import { api } from "./api";

export async function GetProfile() {
    const role = JSON.parse(localStorage.getItem("role"))[0];
    try {
        const response = await api.get(`profile/?role=${role}`);
        return response;
    } catch (error) {
        console.log(error);
        return error;
    }
}

export async function CreateProfile(profileData) {
    const role = JSON.parse(localStorage.getItem("role"))[0];
    const formData = new FormData();

    for (const key in profileData) {
        const value = profileData[key];
        if (value !== null && value !== undefined) {
            formData.append(key, value);
        }
    }

    try {
        const response = await api.post(`profile/?role=${role}`, formData);
        console.log(response);
        return response;
    } catch (error) {
        console.log(error);
        return error;
    }
}

export async function UpdateProfile(updateProfile) {
    const role = JSON.parse(localStorage.getItem("role"))[0];
    const formData = new FormData();

    for (const key in updateProfile) {
        const value = updateProfile[key];
        if (value !== null && value !== undefined) {
            formData.append(key, value);
        }
    }

    try {
        const response = await api.patch(`profile/?role=${role}`, formData);
        console.log(response);
        return response;
    } catch (error) {
        console.log(error);
        return error;
    }
}

// Rider functions (waise hi rahenge)
export async function GetRiderProfile() {
    try {
        const response = await api.get("profile/?role=Rider");
        return { success: true, data: response.data };
    } catch (error) {
        console.log("Get Rider Profile Error:", error);
        return { success: false, error: error.response?.data || "Network Error" };
    }
}

export async function SubmitRiderForm(formData) {
    try {
        const response = await api.post("profile/?role=Rider", formData);
        return { success: true, data: response.data };
    } catch (error) {
        console.log("Submit Rider Form Error:", error);
        return { success: false, error: error.response?.data || "Network Error" };
    }
}


















// import { api } from "./api"



// export async function GetProfile(){

//     const role=JSON.parse(localStorage.getItem('role'))[0]
//     console.log(role)
//     try{
//     const response= await api.get(`profile/?role=${role}`)
//     console.log(response)
//     return response
// }catch(error){
//     console.log(error)
//     return error
// }}
// export async function CreateProfile(profileData){
//     const role=JSON.parse(localStorage.getItem('role'))[0]
//     const formData = new FormData();
//     for (const key in profileData) {
//         formData.append(key, profileData[key]);
//     }
//     try{
//         const response= await api.post(`profile/?role=${role}`,formData)
//         console.log(response)
//         return response
//     }catch(error){
//         console.log(error)
//         return error
//     }}
// export async function UpdateProfile(updateProfile){
//     const role=JSON.parse(localStorage.getItem('role'))[0]
//     const formData = new FormData();
//     for (const key in updateProfile) {
//         formData.append(key, updateProfile[key]);
//     }
//     try{
//         const response= await api.patch(`profile/?role=${role}`,formData)
//         console.log(response)
//         return response
//     }catch(error){
//         console.log(error)
//         return error
//     }}






// // Rider ke liye GET function (Status check karne ke liye)
// export async function GetRiderProfile() {
//     try {
//         const response = await api.get('profile/?role=Rider');
//         return { success: true, data: response.data };
//     } catch (error) {
//         console.log("Get Rider Profile Error:", error);
//         return { success: false, error: error.response?.data || "Network Error" };
//     }
// }

// // Rider ke liye POST function (Form submit karne ke liye)
// export async function SubmitRiderForm(formData) {
//     try {
//         const response = await api.post('profile/?role=Rider', formData);
//         return { success: true, data: response.data };
//     } catch (error) {
//         console.log("Submit Rider Form Error:", error);
//         return { success: false, error: error.response?.data || "Network Error" };
//     }
// }