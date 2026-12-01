import { useState } from 'react';
import { useCreateUser } from '../hooks/useCreateUsers.js';

export default function AddUser() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const mutation = useCreateUser();

  function handleSubmit(e) {
    e.preventDefault();

    mutation.mutate({ firstName, lastName, email, password }, {
      onSuccess: () => {
        setFirstName('');
        setLastName('');
        setEmail('');
        setPassword('');
      },
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Add User</h2>

      <input
        placeholder="First name"
        value={firstName}
        onChange={(e) => setFirstName(e.target.value)}
        required
      />

      <input
        placeholder="Last name"
        value={lastName}
        onChange={(e) => setLastName(e.target.value)}
        required
      />

      <input
        placeholder="Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />

      <input
        placeholder="Password (at least 8 characters, including a number)"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        minLength={8}
        maxLength={72}
        pattern="(?=.*[A-Za-z])(?=.*[0-9]).{8,72}"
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