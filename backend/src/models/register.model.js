import mongoose from "mongoose";

const registerSchema = new mongoose.Schema({
	rollNo: {
		type: Number,
		required: true,
	},
	inDateAndTime: // START ACTION (Student enters campus)
	{
		type: Date,
		default: Date.now,
		required: true,
	},
	outDateAndTime: // END ACTION (Student leaves campus)
	{
		type: Date,
		// CRITICAL FIX: Removed default: Date.now and required: true
		// It will be null/undefined when created and updated later.
	},
}, { timestamps: true });

registerSchema.methods.getOutDateTime = () => {
	const date = this.outDateAndTime.toLocaleDateString()
	const time = this.outDateAndTime.toLocaleTimeString()
	return { date, time }
}

registerSchema.methods.getInDateTime = () => {
	const date = this.inDateAndTime.toLocaleDateString()
	const time = this.inDateAndTime.toLocaleTimeString()
}

export const Register = mongoose.model("Register", registerSchema);