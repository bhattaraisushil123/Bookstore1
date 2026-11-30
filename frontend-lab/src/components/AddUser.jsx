import { useState } from 'react';
import { useCreateUser } from '../hooks/useCreateUsers.js';

export default function AddUser() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const mutation = useCreateUser();

  function handleSubmit(e) {
    e.preventDefault();

    mutation.mutate({ name, email }, {
      onSuccess: () => {
        setName('');
        setEmail('');
      },
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Add User</h2>

      <input
        placeholder="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />

      <input
        placeholder="Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />

      <button disabled={mutation.isPending}>
        {mutation.isPending ? 'Adding...' : 'Add User'}
      </button>

      {mutation.isError && (
        <p>{mutation.error.message}</p>
      )}
    </form>
  );
}