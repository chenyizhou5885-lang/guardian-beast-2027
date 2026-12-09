export default function AttributeSeal({ label }: { label: string }) {
  return <div className="attribute-seal" aria-label={`年度守护属性：${label}`}><span className="display-serif text-title">{label}</span></div>;
}
