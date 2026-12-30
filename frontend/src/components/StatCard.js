export default function StatCard({ title, value, icon }) {
  return (
    <div className="p-6 bg-white rounded-lg shadow border border-gray-100">
      <div className="text-gray-500 text-sm uppercase tracking-wider">{title}</div>
      <div className="text-3xl font-bold mt-2">{value}</div>
    </div>
  );
}