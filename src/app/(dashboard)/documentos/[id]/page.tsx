import { redirect } from 'next/navigation'

export default function DocumentoDetailPage({ params }: { params: { id: string } }) {
  redirect('/documentos?id=' + params.id)
}