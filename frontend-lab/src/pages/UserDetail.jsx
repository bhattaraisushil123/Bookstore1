import { useParams, Link } from 'react-router-dom';
import { useUser } from '../hooks/useUsers.js';

export default function UserDetail() {
  const { id } = useParams();
  const { data: user, isPending, isError, error } = useUser(id);

  if (isPending) return <p>Loading user...</p>;

  if (isError) return <p>Error: {error.message}</p>;

  return (
    <div>
      <h1>User Details</h1>
      <p>ID: {user.id}</p>
      <p>Name: {user.name}</p>
      <p>Email: {user.email}</p>
      <p>Phone: {user.phone}</p>
      <p>Website: {user.website}</p>

      <Link to="/users">Back to Users</Link>
    </div>
  );
}