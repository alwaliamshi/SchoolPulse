
import { useEffect, useState } from 'react'
import { getRoleDefinitions } from '../../features/auth/roleService'
import type { RoleDefinition } from '../../features/auth/roleTypes'

export default function RoleManagement() {
  const [roles, setRoles] = useState<RoleDefinition[]>([])
  const [selectedId, setSelectedId] = useState('')
  const [editedTitle, setEditedTitle] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    const loadRoles = async () => {
      try {
        const result = await getRoleDefinitions()

        if (cancelled) return

        setRoles(result)
        setSelectedId(result[0]?.id ?? '')
        setEditedTitle(result[0]?.title ?? '')
      } catch {
        if (!cancelled) {
          setError(
            'Could not load roles. Check your connection and Firestore access.',
          )
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void loadRoles()

    return () => {
      cancelled = true
    }
  }, [])

  const selectedRole = roles.find((role) => role.id === selectedId)

  const selectRole = (id: string) => {
    const role = roles.find((item) => item.id === id)
    setSelectedId(id)
    setEditedTitle(role?.title ?? '')
  }

  return (
    <main style={{ maxWidth: 1100, margin: '0 auto', padding: 24 }}>
      <h1>Role Management</h1>
      <p>
        View SchoolPulse roles and prepare changes to their display titles.
        Role IDs remain stable.
      </p>

      {loading && <p>Loading roles…</p>}
      {error && <p role="alert">{error}</p>}

      {!loading && !error && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(220px, 1fr) minmax(280px, 2fr)',
            gap: 24,
          }}
        >
          <section>
            <h2>Available roles ({roles.length})</h2>
            <div style={{ display: 'grid', gap: 8 }}>
              {roles.map((role) => (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => selectRole(role.id)}
                  aria-pressed={selectedId === role.id}
                  style={{
                    padding: 12,
                    textAlign: 'left',
                    border: '1px solid #d1d5db',
                    borderRadius: 8,
                    background:
                      selectedId === role.id ? '#dcfce7' : '#ffffff',
                    color: '#111827',
                    cursor: 'pointer',
                  }}
                >
                  <strong>{role.title}</strong>
                  <br />
                  <small>{role.id}</small>
                </button>
              ))}
            </div>
          </section>

          <section
            style={{
              border: '1px solid #d1d5db',
              borderRadius: 12,
              padding: 20,
              alignSelf: 'start',
            }}
          >
            {selectedRole ? (
              <>
                <h2>Role details</h2>

                <p>
                  <strong>Role ID:</strong> {selectedRole.id}
                </p>

                <p>
                  <strong>Type:</strong>{' '}
                  {selectedRole.isBuiltIn ? 'Built-in role' : 'Custom role'}
                </p>

                <p>
                  <strong>Status:</strong>{' '}
                  {selectedRole.isActive ? 'Active' : 'Inactive'}
                </p>

                <label
                  htmlFor="role-title"
                  style={{ display: 'block', fontWeight: 600 }}
                >
                  Display title
                </label>

                <input
                  id="role-title"
                  value={editedTitle}
                  onChange={(event) => setEditedTitle(event.target.value)}
                  maxLength={80}
                  style={{
                    boxSizing: 'border-box',
                    width: '100%',
                    marginTop: 8,
                    padding: 10,
                    border: '1px solid #9ca3af',
                    borderRadius: 6,
                  }}
                />

                <h3>Permissions ({selectedRole.permissions.length})</h3>
                <ul>
                  {selectedRole.permissions.map((permission) => (
                    <li key={permission}>{permission}</li>
                  ))}
                </ul>

                <p role="status">
                  Your title change is currently a draft only. Saving and
                  permission editing will be enabled after we secure the
                  Firestore write rules.
                </p>

                <button
                  type="button"
                  disabled
                  title="Saving will be enabled after security rules are ready"
                  style={{
                    padding: '10px 16px',
                    border: 0,
                    borderRadius: 6,
                    background: '#9ca3af',
                    color: '#ffffff',
                    cursor: 'not-allowed',
                  }}
                >
                  Save changes (not enabled yet)
                </button>
              </>
            ) : (
              <p>Select a role to view its details.</p>
            )}
          </section>
        </div>
      )}
    </main>
  )
}
