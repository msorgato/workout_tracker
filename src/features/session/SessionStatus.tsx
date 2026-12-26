import { Button } from '../../components/ui/Button'
import { useSession } from './SessionContext'
export function SessionStatus() {
  const { loading, error, pending, unsafe, retry, orphan, discard } = useSession()
  return (
    <>
      {orphan && (
        <div role="alert">
          Serie non sincronizzabile ({orphan.exerciseId}, {orphan.set.weight} kg x {orphan.set.reps}
          ).{' '}
          <Button
            onClick={() => {
              if (window.confirm('Rimuovere questo invio dal dispositivo?')) discard()
            }}
          >
            Rimuovi invio
          </Button>
        </div>
      )}
      {unsafe && (
        <p role="alert">Memoria locale indisponibile. Tieni aperta l'app fino alla conferma.</p>
      )}
      {loading ? (
        <p role="status">Verifica sessione...</p>
      ) : error ? (
        <div role="alert">
          {error} <Button onClick={retry}>Riprova</Button>
        </div>
      ) : pending ? (
        <p role="status">Salvataggio in corso... Attendi prima di terminare.</p>
      ) : null}
    </>
  )
}
