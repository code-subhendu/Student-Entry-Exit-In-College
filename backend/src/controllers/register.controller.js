import { Register} from "../models/register.model.js";
import { Student } from "../models/student.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import asyncHandler from "../utils/AsyncHandler.js";

// New Flow: Step 1 (In Entry) - Creates a new record
const createInEntry = asyncHandler(async (req, res) => {
    const { rollNo } = req.body;
    console.log("Body : ", req.body);

    const userExist=await Student.findOne({rollNo})
    if(!userExist){
        return res.status(300).json(
            new ApiResponse(300,"",`No student found || Roll No: ${rollNo}`)
        );
    }

    // CHECK: Look for an existing entry where outDateAndTime is null (Student is currently IN)
    const existingInEntry = await Register.findOne({
        $and: [
            { rollNo },
            { outDateAndTime: null } // Queries for currently "in"
        ]
    });
    if(existingInEntry){
        return res.status(300).json(
            new ApiResponse(300,"",`Student already in the campus || Roll No: ${rollNo}`)
        );
    }

    // ACTION: Create new entry, setting the IN time. OUT time is left null by schema default.
    const inEntry=await Register.create({ rollNo, inDateAndTime: Date.now() }); 
    
    if(!inEntry){
        throw new ApiError(400, "In entry failed")
    }

    return res.status(200).json(
        new ApiResponse(200,"",`In entry successfully created || Roll No: ${rollNo}`)
    );
})

// New Flow: Step 2 (Out Entry) - Updates the existing record
const createOutEntry = asyncHandler(async (req, res) => {
    const { rollNo } = req.body;
    console.log("Roll No : ", rollNo);

    const userExist=await Student.findOne({rollNo})
    if(!userExist){
        return res.status(300).json(
            new ApiResponse(300,"",`No student found || Roll No: ${rollNo}`)
        );
    }

    // CHECK: Look for an active IN entry (where outDateAndTime is null)
    const existingInEntry = await Register.findOne({
        $and: [
            { rollNo },
            { outDateAndTime: null } // Queries for an active "in" record
        ]
    });
    if(!existingInEntry){
        // The student is currently OUT (no active IN record exists)
        return res.status(300).json(
            new ApiResponse(300,"",`No active in entry found. Please create an In Entry first || Roll No: ${rollNo}`)
        );
    }

    // ACTION: Update the active record by setting the OUT time
    const outEntry = await Register.findOneAndUpdate(
        { rollNo, outDateAndTime: null }, // Finds the active "in" record
        { outDateAndTime: Date.now() }
    );
    if(!outEntry){
        throw new ApiError(400, "Out entry failed")
    }

    return res.status(200).json(
        new ApiResponse(200,"",`Out entry successfully created || Roll No: ${rollNo}`)
    );
})

export {
    createOutEntry,
    createInEntry}