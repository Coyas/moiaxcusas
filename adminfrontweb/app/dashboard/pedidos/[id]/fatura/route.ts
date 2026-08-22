import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

const BASE = process.env.API_URL ?? 'http://localhost:8090'

export async function GET(_req: Request, ctx: RouteContext<'/dashboard/pedidos/[id]/fatura'>) {
  const { id } = await ctx.params
  const store = await cookies()
  const token = store.get('token')?.value
  if (!token) return NextResponse.json({ message: 'Não autenticado' }, { status: 401 })

  const res = await fetch(`${BASE}/api/orders/${id}/invoice/pdf`, {
    headers: { Authorization: `Bearer ${token}` },
  })

  if (!res.ok) {
    const message = res.status === 404 ? 'Fatura ainda não emitida' : 'Erro ao obter fatura'
    return NextResponse.json({ message }, { status: res.status })
  }

  const pdf = await res.arrayBuffer()
  return new NextResponse(pdf, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': res.headers.get('content-disposition') ?? 'attachment; filename="fatura.pdf"',
    },
  })
}
