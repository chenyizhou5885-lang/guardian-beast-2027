/**
 * 本地 SMTP 收信桩：用来在没有第三方邮件账号时，验证「真实 SMTP 发送 → 收信」整条链路。
 * 用法：node test/smtp-sink.mjs 2525 [输出目录]
 * 收到的每封信保存为 <输出目录>/mail-<n>.eml，并在 stdout 打印 RCPT 与主题行。
 */
import net from 'node:net';
import fs from 'node:fs';
import path from 'node:path';

const port = Number(process.argv[2] ?? 2525);
const outDir = process.argv[3] ?? '/tmp/smtp-sink';
fs.mkdirSync(outDir, { recursive: true });

let count = 0;

const server = net.createServer((socket) => {
  let buffer = '';
  let inData = false;
  let data = '';
  let rcpt = '';
  socket.setEncoding('utf8');
  socket.write('220 local-sink ESMTP ready\r\n');

  socket.on('data', (chunk) => {
    buffer += chunk;
    while (true) {
      if (inData) {
        const end = buffer.indexOf('\r\n.\r\n');
        if (end === -1) return;
        data += buffer.slice(0, end);
        buffer = buffer.slice(end + 5);
        inData = false;
        count += 1;
        const file = path.join(outDir, `mail-${count}.eml`);
        fs.writeFileSync(file, data);
        const subject = /Subject: (.+)/i.exec(data)?.[1] ?? '(无主题)';
        console.log(`RECEIVED #${count} to=${rcpt} subject=${subject} file=${file}`);
        data = '';
        socket.write('250 2.0.0 queued as local-sink\r\n');
        continue;
      }
      const lineEnd = buffer.indexOf('\r\n');
      if (lineEnd === -1) return;
      const line = buffer.slice(0, lineEnd);
      buffer = buffer.slice(lineEnd + 2);
      const upper = line.toUpperCase();
      if (upper.startsWith('EHLO')) socket.write('250-local-sink\r\n250-8BITMIME\r\n250 SIZE 10485760\r\n');
      else if (upper.startsWith('HELO')) socket.write('250 local-sink\r\n');
      else if (upper.startsWith('MAIL FROM')) socket.write('250 2.1.0 ok\r\n');
      else if (upper.startsWith('RCPT TO')) { rcpt = line.slice(line.indexOf('<') + 1, line.lastIndexOf('>')); socket.write('250 2.1.5 ok\r\n'); }
      else if (upper.startsWith('DATA')) { inData = true; socket.write('354 end with <CRLF>.<CRLF>\r\n'); }
      else if (upper.startsWith('RSET')) socket.write('250 ok\r\n');
      else if (upper.startsWith('NOOP')) socket.write('250 ok\r\n');
      else if (upper.startsWith('QUIT')) { socket.write('221 bye\r\n'); socket.end(); }
      else socket.write('250 ok\r\n');
    }
  });
});

server.listen(port, '127.0.0.1', () => console.log(`SMTP sink listening on 127.0.0.1:${port}, out=${outDir}`));
