import { redirect } from 'next/navigation'

export default function ComunidadDetailPage({ params }: { params: { id: string } }) {
  redirect('/comunidades/' + params.id + '/documentos')
}