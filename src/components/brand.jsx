const base = import.meta.env?.BASE_URL || '/'

export function Brand({compact = false}) {
  return compact ? <span className="brand brand-compact"><img src={`${base}images/logo.png`} width="1536" height="1024" alt="King Bible"/></span>
    : <div className="brand brand-wordmark"><img src={`${base}images/logo.png`} width="1536" height="1024" alt="King Bible"/></div>
}
