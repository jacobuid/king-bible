import {useState} from 'react'
import {Brand} from './brand'
import {SignIn, ForgotPassword, VerifyEmail, SignOut} from '@jacobuid/king-auth'
import {Button} from './ui/button'
import {Card} from './ui/card'

export function AuthGate({auth, children}) {
  const [view, setView] = useState('signin')
  const [notice, setNotice] = useState('')

  if (auth.isLoading) {
    return <main className="auth-screen"><Card className="auth-gate-card"><Brand/><h1>King Bible</h1><p role="status">Checking your King Auth session…</p></Card></main>
  }

  if (auth.isSignedIn && auth.user?.id && auth.user.emailVerified) return children

  function navigate(next) {
    setNotice('')
    setView(next)
  }

  const needsVerification = auth.isSignedIn && auth.user?.id && !auth.user.emailVerified
  const titles = {forgot: 'Reset your password', verify: 'Verify your email'}

  return <main className="auth-screen">
    <Card className="auth-gate-card">
      <Brand/>
      {(needsVerification || view !== 'signin') && <h1>{needsVerification ? titles.verify : titles[view]}</h1>}
      {notice && <p role="status" className="king-auth-status">{notice}</p>}
      {auth.error && <p role="alert" className="king-auth-error">{auth.error.message}</p>}
      {needsVerification ? <>
        <VerifyEmail email={auth.user.email}/>
        <SignOut className="auth-back">Use a different account</SignOut>
      </> : <>
        {view === 'signin' && <SignIn className="sign-in-form"/>}
        {view === 'forgot' && <ForgotPassword onSuccess={() => {setView('signin'); setNotice('Password reset. Sign in with your new password.')}}/>}
        {view === 'verify' && <VerifyEmail/>}
        <nav className="auth-gate-links" aria-label="Account help">
          {view !== 'signin' && <Button variant="outline" onClick={() => navigate('signin')}>Back to sign in</Button>}
          {view === 'signin' && <>
            <Button variant="link" onClick={() => navigate('forgot')}>Forgot password?</Button>
            <Button variant="link" onClick={() => navigate('verify')}>Verify email</Button>
          </>}
        </nav>
      </>}
    </Card>
  </main>
}
