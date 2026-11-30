
import { Link } from 'react-router-dom';
import { useUsers } from '../hooks/useUsers.js';
import { useUiStore } from '../store/ui.js';

export default function Users() {
  const { data: users = [], isPending, isError, error, refetch } = useUsers();

  const { view, search, setView, setSearch } = useUiStore();

  const filteredUsers = users.filter((user) =>
    user.name.toLowerCase().includes(search.toLowerCase()) ||
    user.email.toLowerCase().includes(search.toLowerCase())
  );

  if (isPending) return <p>Loading users...</p>;

  if (isError) {
    return (
      <div>
        <p>{error.message}</p>
        <button onClick={() => refetch()}>Retry</button>
      </div>
    );
  }

  return (
    <div>
      <h1>Users List</h1>

      <input
        type="text"
        placeholder="Search users..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <button onClick={() => setView('grid')}>Grid View</button>
      <button onClick={() => setView('list')}>List View</button>

      <div className={view === 'grid' ? 'users-grid' : 'users-list'}>
        {filteredUsers.map((user) => (
          <div key={user.id}>
            <h3>{user.name}</h3>
            <p>{user.email}</p>
            <Link to={`/users/${user.id}`}>View Details</Link>
          </div>
        ))}
      </div>

      {filteredUsers.length === 0 && <p>No users found.</p>}
    </div>
  );
}
