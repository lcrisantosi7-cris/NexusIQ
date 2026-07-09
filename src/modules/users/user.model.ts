import mongoose, { Schema } from 'mongoose';

const userSchema = new Schema({
    name: { 
        type: String, 
        required: true, 
        trim: true 
    },
    email: { 
        type: String, 
        required: true, 
        unique: true, // Esto evita que dos personas se registren con el mismo email
        lowercase: true,
        trim: true 
    },
    password: { 
        type: String, 
        required: true 
    },
}, { 
    timestamps: true // Esto añade automáticamente 'createdAt' y 'updatedAt'
});

export const User = mongoose.model('User', userSchema);