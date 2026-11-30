import { useState } from 'react';
import { useCreateUser } from '../hooks/useCreateUser';

export default function AddUser() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');

    const {
        mutate,
        isPending,
        isError,
        error
    } = useCreateUser();

    const handleSubmit = (e) => {
        e.preventDefault();

        mutate(
            { name, email },
            {
                onSuccess: () => {
                    setName('');
                    setEmail('');
                }
            }
        );
    };

    return (
        <div>
            <h2>Add User</h2>

            <form onSubmit={handleSubmit}>
                <div>
                    <label>Name</label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter name"
                        required
                    />
                </div>

                <div>
                    <label>Email</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter email"
                        required
                    />
                </div>

                <button type="submit" disabled={isPending}>
                    {isPending ? 'Adding...' : 'Add User'}
                </button>
            </form>

            {isError && (
                <p style={{ color: 'red' }}>
                    Error: {error.message}
                </p>
            )}
        </div>
    );
}