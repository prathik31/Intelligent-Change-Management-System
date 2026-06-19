import { NavLink, useLocation } from 'react-router-dom'
import {
  Home,
  FilePlus,
  ClipboardList,
  Clock,
  ListChecks,
  BookOpen,
  User,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useDataContext } from '../context/DataContext'

const navigation = [
  { label: 'Dashboard', path: '/dashboard', icon: Home },
  { label: 'Create CR', path: '/cr/create', icon: FilePlus, roles: ['ENGINEER', 'ADMIN'] },
  { label: 'My CRs', path: '/cr/list', icon: ClipboardList, roles: ['ENGINEER', 'APPROVER', 'ADMIN'] },
  { label: 'Pending Approvals', path: '/approvals/pending', icon: Clock, roles: ['APPROVER', 'ADMIN'] },
  { label: 'Approval History', path: '/approvals/history', icon: ListChecks, roles: ['APPROVER', 'ADMIN'] },
  { label: 'Runbooks', path: '/runbooks', icon: BookOpen, roles: ['APPROVER', 'ADMIN'] },
  { label: 'My Tasks', path: '/technician/tasks', icon: ClipboardList, roles: ['TECHNICIAN', 'ADMIN'] },
  { label: 'Profile', path: '/technician/profile', icon: User, roles: ['TECHNICIAN', 'ADMIN'] },
  { label: 'Execution History', path: '/technician/history', icon: ListChecks, roles: ['TECHNICIAN', 'ADMIN'] },
]

const Sidebar = ({ collapsed, mobileOpen, onToggleCollapse, onCloseMobile }) => {
  const { user, role } = useAuth()
  const { pathname } = useLocation()
  const { refreshAll } = useDataContext()

  console.log('USER ROLE:', user)

  const filteredNavigation = navigation.filter((item) => {
    if (!item.roles) return true

    return item.roles.includes(role)
  })

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-slate-900/30 lg:hidden"
          onClick={onCloseMobile}
          aria-label="Close navigation"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col gap-6 overflow-y-auto border-r border-slate-200 bg-white px-4 py-6 shadow-xl transition-all duration-200 lg:sticky lg:top-0 lg:z-auto lg:h-full lg:flex-none lg:translate-x-0 lg:shadow-none ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } ${collapsed ? 'lg:w-20 lg:px-2' : 'lg:w-64'}`}
      >
        <div className={collapsed ? 'lg:px-0' : 'px-2'}>
          <div className={`flex items-center gap-3 px-2 ${collapsed ? 'lg:justify-center lg:px-0' : ''}`}>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white font-semibold">
              TC
            </div>
            <div className={collapsed ? 'lg:hidden' : ''}>
              <div className="text-sm font-semibold text-slate-900">Telecom Change</div>
              <div className="text-xs text-slate-500">AI Change Workflow</div>
            </div>
            <button
              type="button"
              onClick={onCloseMobile}
              className="ml-auto rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 lg:hidden"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <nav className="mt-6 flex flex-1 flex-col gap-2 px-2">
          {filteredNavigation.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => {
                  if (pathname === item.path) refreshAll()
                  onCloseMobile()
                }}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${
                    isActive ? 'bg-blue-100 text-blue-700' : 'text-slate-700 hover:bg-blue-50 hover:text-slate-900'
                  } ${collapsed ? 'lg:justify-center lg:px-2' : ''}`
                }
                title={collapsed ? item.label : undefined}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className={collapsed ? 'lg:hidden' : ''}>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>

        <div className={`mt-auto px-3 ${collapsed ? 'lg:hidden' : ''}`}>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-600">
            <div className="font-semibold text-slate-900">Workflow support</div>
            <p className="mt-2 text-xs">Track the request lifecycle from draft through analysis and approvals.</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleCollapse}
          className="hidden items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 lg:flex"
          aria-label={collapsed ? 'Expand navigation' : 'Collapse navigation'}
          title={collapsed ? 'Expand navigation' : 'Collapse navigation'}
        >
          {collapsed ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
        </button>
      </aside>
    </>
  )
}

export default Sidebar
