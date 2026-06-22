const apiendpoints = {
    //collegeamdin application endpoints
    getallapplications:"/collegeApplications",
    studentDetails:"/college/studentapplicationDetails",
    updateStatus:"/college/staus",

    //collegeadmin settings module endpoints

    //placements
    createplacement:"/create-studentplacement",
    studentplacements:"/get-allstudentplacements",
    deleteplacement:"/delete-placement",

    //reviews
    getallreviews:"/my-reviews",
    replytoreview:"/review/reply",


}

const superadminendpoints = {
    //college Users
    getallcollegeUsers:"/superadmin/get-allcollegeusers",
    updateCollege:"/superadmin/update-status"
}

module.exports = {apiendpoints,superadminendpoints}