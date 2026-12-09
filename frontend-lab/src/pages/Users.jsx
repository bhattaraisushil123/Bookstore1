
import { Link } from 'react-router-dom';
import { useUsers } from '../hooks/useUsers.js';
import { useUiStore } from '../store/ui.js';
import AddUser from '../components/AddUser.jsx';

export default function Users() {
  const {
    data: users = [],
    isPending,
    isError,
    error,
    refetch,
  } = useUsers();

  const { view, search, setView, setSearch } = useUiStore();

  const filteredUsers = users.filter((user) =>
    `${user.firstName} ${user.lastName}`
      .toLowerCase()
      .includes(search.toLowerCase()) ||
    user.email.toLowerCase().includes(search.toLowerCase())
  );

  // Skeleton loading UI
  if (isPending) {
    return (
      <div className="p-6 min-h-[400px]">
        <h1 className="text-2xl font-bold mb-6">Users List</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-40 rounded-lg border p-4 animate-pulse"
            >
              <div className="h-5 w-1/2 bg-gray-200 rounded mb-4" />
              <div className="h-4 w-3/4 bg-gray-200 rounded mb-3" />
              <div className="h-4 w-1/3 bg-gray-200 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-6">
        <p>{error.message}</p>
        <button onClick={() => refetch()}>Retry</button>
      </div>
    );
  }

  return (
    <div className="p-6 min-h-[400px]">
      <h1 className="text-2xl font-bold mb-4">Users List</h1>

      <AddUser />

      <input
        type="text"
        placeholder="Search users..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="border rounded p-2 my-4"
      />

      <div className="flex gap-2 mb-4">
        <button onClick={() => setView('grid')}>Grid View</button>
        <button onClick={() => setView('list')}>List View</button>
      </div>

      <div className={view === 'grid' ? 'users-grid' : 'users-list'}>
        {filteredUsers.map((user) => (
          <div key={user.id}>
            <h3>{user.firstName} {user.lastName}</h3>
            <p>{user.email}</p>
            <Link to={`/users/${user.id}`}>View Details</Link>
          </div>
        ))}
      </div>

      {filteredUsers.length === 0 && <p>No users found.</p>}
    </div>
  );
}
