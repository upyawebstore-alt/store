import Link from "next/link";

export default function NotFound() {
  return (
    <div className="empty">
      <h1>Página não encontrada</h1>
      <p>O endereço não existe ou o produto já não está à venda.</p>
      <Link className="btn" href="/">Ver produtos</Link>
    </div>
  );
}
