import { useState, useEffect } from 'react'

export default function PresenceBar({ provider }) {
  const [users, setUsers] = useState([])

  useEffect(() => {
    if (!provider) return

    function updateUsers() {
      const states = provider.awareness.getStates()
      const userList = []

      states.forEach((state, clientId) => {
        if (state.user && clientId !== provider.awareness.clientID) {
          userList.push({ ...state.user, clientId })
        }
      })

      setUsers(userList)
    }

    provider.awareness.on('change', updateUsers)
    updateUsers()

    return () => {
      provider.awareness.off('change', updateUsers)
    }
  }, [provider])

  // Also include the local user
  const localUser = provider?.awareness?.getLocalState()?.user

  return (
    <div className="presence-bar" id="presence-bar">
      {localUser && (
        <div
          className="presence-chip local"
          title={`${localUser.name} (you)`}
          style={{ '--user-color': localUser.color }}
        >
          <span className="presence-avatar" style={{ backgroundColor: localUser.color }}>
            {localUser.name.charAt(0).toUpperCase()}
          </span>
        </div>
      )}

      {users.map((user) => (
        <div
          key={user.clientId}
          className="presence-chip"
          title={user.name}
          style={{ '--user-color': user.color }}
        >
          <span className="presence-avatar" style={{ backgroundColor: user.color }}>
            {user.name.charAt(0).toUpperCase()}
          </span>
        </div>
      ))}

      <span className="presence-count">
        {users.length + (localUser ? 1 : 0)} online
      </span>
    </div>
  )
}
