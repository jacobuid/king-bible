import {Dialog} from 'radix-ui'
import {TriangleAlert} from 'lucide-react'
import {Button} from './ui/button'

export function CloudSyncError({error,onDismiss,onRetry}){
  return <Dialog.Root open={Boolean(error)} onOpenChange={open=>{if(!open)onDismiss()}}>
    <Dialog.Portal container={typeof document==='undefined'?undefined:document.querySelector('.typeset-app')}>
      <Dialog.Overlay className="award-dialog-overlay"/>
      <Dialog.Content className="award-dialog cloud-sync-alert" role="alertdialog">
        <header><Dialog.Title><TriangleAlert aria-hidden="true"/> Cloud sync failed</Dialog.Title><Dialog.Description>{error}</Dialog.Description></header>
        <div className="award-dialog-body"><p>Your latest changes are on this device and have not been synced to your King account.</p></div>
        <footer><Button variant="outline" onClick={onDismiss}>Close</Button><Button onClick={onRetry}>Retry sync</Button></footer>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
}
