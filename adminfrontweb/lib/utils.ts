export function formatPrice(n: number): string {
  return new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(n)
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('pt-PT', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(iso))
}

export function getStatusLabel(status: string): { label: string; color: string } {
  const map: Record<string, { label: string; color: string }> = {
    PENDING:     { label: 'Pendente',    color: 'bg-yellow-100 text-yellow-800' },
    CONFIRMED:   { label: 'Confirmado',  color: 'bg-blue-100 text-blue-800' },
    SHIPPED:     { label: 'Enviado',     color: 'bg-purple-100 text-purple-800' },
    DELIVERED:   { label: 'Entregue',    color: 'bg-green-100 text-green-800' },
    CANCELLED:   { label: 'Cancelado',   color: 'bg-red-100 text-red-800' },
    ACTIVE:      { label: 'Ativo',       color: 'bg-green-100 text-green-800' },
    INACTIVE:    { label: 'Inativo',     color: 'bg-gray-100 text-gray-600' },
    PAID:        { label: 'Pago',        color: 'bg-green-100 text-green-800' },
    ADMIN:       { label: 'Admin',       color: 'bg-indigo-100 text-indigo-800' },
    CUSTOMER:    { label: 'Cliente',     color: 'bg-gray-100 text-gray-700' },
    DISPATCHED:  { label: 'Despachado',  color: 'bg-blue-100 text-blue-800' },
    IN_TRANSIT:  { label: 'Em trânsito', color: 'bg-purple-100 text-purple-800' },
    FAILED:      { label: 'Falhou',      color: 'bg-red-100 text-red-800' },
  }
  return map[status] ?? { label: status, color: 'bg-gray-100 text-gray-600' }
}

export function getCarrierLabel(carrier: string): string {
  const map: Record<string, string> = {
    MANUAL: 'Estafeta próprio',
    CTT: 'CTT',
    UBER_DIRECT: 'Uber Direct',
  }
  return map[carrier] ?? carrier
}
