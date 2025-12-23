


const logoutSuperAdmin= (req,res)=>{

    res.clearCookie("super_admin",{httpOnly:true,secure: true,
        sameSite:"none",});
        return res.status(200).json({ message: "Logout successful" });


}


const logoutAdmin= (req,res)=>{
    
    res.clearCookie("admin_Token",{httpOnly:true,secure: true,sameSite:"none"});
    return res.status(200).json({message:"Logout successful"});

}



const logoutEmployee=(req,res)=>{
    res.clearCookie("employee_Token",{httpOnly:true,secure: true,sameSite:"none"});
    return res.status(200).json({message:"Logout successful"});
}

module.exports = {logoutSuperAdmin,logoutAdmin,logoutEmployee};