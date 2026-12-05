import { useState } from 'react';
import { admin, money, downloadCSV } from '../../lib/adminApi.js';
import { useLoad } from './hooks.jsx';

const today = () => new Date().toISOString().slice(0, 10);
const CATS = ['Ingredientes', 'Transporte', 'Uniforme', 'Marketing', 'Impuestos', 'Otros'];
const loadAcc = () => Promise.all([admin.accounting(), admin.expenses()]);

export default function Accounting() {
  const { data, reload } = useLoad(loadAcc);
  const [f, setF] = useState({ date: today(), concept: '', category: CATS[0], amount: '' });
  if (!data) return null;
  const [acc, expenses] = data;

  const add = async (e) => {
    e.preventDefault();
    await admin.addExpense({ ...f, amount: Math.round(Number(f.amount)) });
    setF({ ...f, concept: '', amount: '' });
    reload();
  };
  const exportCSV = () => downloadCSV('contabilidad.csv', [
    ['Mes', 'Ingresos', 'Gastos', 'Resultado'],
    ...acc.months.map((m) => [m.month, m.income, m.expenses, m.income - m.expenses]),
    [],
    ['Fecha', 'Concepto', 'Categoría', 'Monto'],
    ...expenses.map((x) => [x.date, x.concept, x.category, x.amount]),
  ]);

  return (
    <section className="admin-sec">
      <div className="kpis">
        {[['Cobrado', acc.income], ['Gastos', acc.expenses], ['Resultado', acc.balance], ['Por cobrar', acc.pending], ['Productos de los servicios (est.)', acc.cogs]].map(([l, v]) => (
          <div className="kpi" key={l}><span className="label">{l}</span><strong className={v < 0 ? 'neg' : ''}>{money(v)}</strong></div>
        ))}
      </div>

      <div className="card">
        <div className="row-between"><h3>Por mes</h3><button className="btn sm" onClick={exportCSV}>Exportar CSV</button></div>
        <div className="table-wrap"><table>
          <thead><tr><th>Mes</th><th>Ingresos</th><th>Gastos</th><th>Resultado</th></tr></thead>
          <tbody>{acc.months.map((m) => (
            <tr key={m.month}><td>{m.month}</td><td>{money(m.income)}</td><td>{money(m.expenses)}</td><td className={m.income < m.expenses ? 'neg' : ''}>{money(m.income - m.expenses)}</td></tr>
          ))}{!acc.months.length && <tr><td colSpan="4" className="mute">Sin movimientos todavía.</td></tr>}</tbody>
        </table></div>
      </div>

      <div className="card">
        <h3>Gastos</h3>
        <form className="inline-form" onSubmit={add}>
          <input type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} required />
          <input type="text" placeholder="Concepto" value={f.concept} onChange={(e) => setF({ ...f, concept: e.target.value })} required />
          <select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>{CATS.map((c) => <option key={c}>{c}</option>)}</select>
          <input type="number" min="1" placeholder="Monto" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} required />
          <button className="btn gold sm">Agregar</button>
        </form>
        <div className="table-wrap"><table>
          <tbody>{expenses.map((x) => (
            <tr key={x.id}><td>{x.date}</td><td>{x.concept}</td><td className="mute">{x.category}</td><td>{money(x.amount)}</td>
              <td><button className="link" onClick={async () => { await admin.delExpense(x.id); reload(); }}>Borrar</button></td></tr>
          ))}</tbody>
        </table></div>
      </div>
    </section>
  );
}
