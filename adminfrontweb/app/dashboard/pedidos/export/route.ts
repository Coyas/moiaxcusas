import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

const BASE = process.env.API_URL ?? 'http://localhost:8090'

export async function GET(req: NextRequest) {
  const store = await cookies()
  const token = store.get('token')?.value
  if (!token) return NextResponse.json({ message: 'Não autenticado' }, { status: 401 })

  const status = req.nextUrl.searchParams.get('status')
  const url = status ? `${BASE}/api/admin/orders/export?status=${encodeURIComponent(status)}` : `${BASE}/api/admin/orders/export`

  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } })
  if (!res.ok) return NextResponse.json({ message: 'Erro ao exportar encomendas' }, { status: res.status })

  const csv = await res.arrayBuffer()
  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': res.headers.get('content-disposition') ?? 'attachment; filename="encomendas.csv"',
    },
  })
}
