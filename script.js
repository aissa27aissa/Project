class Course
{
    constructor(data)
    {
    this.id = data.id;
    this.title = data.title;
    this.department = data.department;
    this.level = data.level;
    this.credits = data.credits;
    this.instructor = data.instructor;
    this.semester = data.semester;
    this.description = data.description;
}
    getId()
    {
        return this.id;
    }
    getTitle()
    {
        return this.title;
    }
    getDepartment()
    {
        return this.department;
    }
    getLevel()
    {
        return this.level;
    }
    getCredits()
    {
        return this.credits;
    }
    getInstructor()
    {
        return this.instructor;
    }
    getSemester()
    {
        return this.semester;
    }
    getDetails()
    {
    return (this.id || "N/A") + "\n\n" +
        "Title: " + (this.title || "N/A") + "\n\n" +
        "Department: " + (this.department || "N/A") + "\n\n" +
        "Level: " + (this.level == null ? "N/A" : this.level) + "\n\n" +
        "Credits: " + (this.credits == null ? "N/A" : this.credits) + "\n\n" +
        "Instructor: " + (this.instructor || "N/A") + "\n\n" +
        "Semester: " + (this.semester || "N/A") + "\n\n" +
        (this.description || "N/A");
}

getSemesterValue()
{
    if (typeof this.semester !== "string")
    {
        return -1;
    }

    const [season, year] = this.semester.split(" ");
    const seasonOrder = { Winter: 1, Spring: 2, Summer: 3, Fall: 4 };

    if (!seasonOrder[season] || !year || year.length !== 4 ||
        isNaN(Number(year)) || String(Number(year)) !== year ||
        Number(year) < 1000)
    {
        return -1;
    }
    return Number(year) * 10 + seasonOrder[season];
}
}

let courses = [];

let fileInput = document.getElementById("jsonFileInput");
let department = document.getElementById("department");
let level = document.getElementById("level");
let credits = document.getElementById("credits");
let instructor = document.getElementById("instructor");
let sortBy = document.getElementById("sortBy");
let courseList = document.getElementById("courseList");
let courseDetails = document.getElementById("courseDetails");
let error = document.getElementById("error");


fileInput.addEventListener("change", loadCourses);
department.addEventListener("change", updateCourses);
level.addEventListener("change", updateCourses);
credits.addEventListener("change", updateCourses);
instructor.addEventListener("change", updateCourses);
sortBy.addEventListener("change", updateCourses);

function loadCourses()
{
    if (fileInput.files.length === 0)
    {
        return;
    }

    let reader = new FileReader();

    reader.onload = function ()
    {
        try
        {
            let data = JSON.parse(reader.result);

            if (!Array.isArray(data))
            {
                throw new Error("Invalid course data.");
            }

            courses = [];

            for (let i = 0; i < data.length; i++)
            {
                if (data[i] === null || typeof data[i] !== "object" || Array.isArray(data[i]))
                {
                    throw new Error("Invalid course object.");
                }
                courses.push(new Course(data[i]));
            }

            error.textContent = "";
            sortBy.value = "none";

            populateFilters();
            updateCourses();
        }
        catch (e)
        {
            showError("Invalid JSON file or course data.");
        }
    };

    reader.onerror = function ()
    {
        showError("Unable to read the file.");
    };

    reader.readAsText(fileInput.files[0]);
}

function showError(message)
{
    courses = [];
    error.textContent = message;
    sortBy.value = "none";

    populateFilters();
    updateCourses();
}


function populateFilters()
{
    let departments = [];
    let levels = [];
    let creditValues = [];
    let instructors = [];

    for (let i = 0; i < courses.length; i++)
    {
        departments.push(courses[i].getDepartment());
        levels.push(courses[i].getLevel());
        creditValues.push(courses[i].getCredits());
        instructors.push(courses[i].getInstructor());
    }
    populateDropdown(department, departments);
    populateDropdown(level, levels);
    populateDropdown(credits, creditValues);
    populateDropdown(instructor, instructors);
}

function populateDropdown(dropdown, values)
{
    dropdown.innerHTML = '<option value="All">All</option>';

    let uniqueValues = [];

    for (let i = 0; i < values.length; i++)
    {
        if (values[i] != null && values[i] !== "" && uniqueValues.indexOf(values[i]) === -1)
        {
            uniqueValues.push(values[i]);

            let option = document.createElement("option");
            option.value = values[i];
            option.textContent = values[i];

            dropdown.appendChild(option);
        }
    }
}

function updateCourses()
{
    let filteredCourses = courses.filter(function (course)
    {

        if (department.value !== "All" && course.getDepartment() !== department.value)
        {
            return false;
        }

        if (level.value !== "All" && String(course.getLevel()) !== level.value)
        {
            return false;
        }

        if (credits.value !== "All" && String(course.getCredits()) !== credits.value)
        {
            return false;
        }

        if (instructor.value !== "All" && course.getInstructor() !== instructor.value)
        {
            return false;
        }
        return true;
    });

    sortCourses(filteredCourses);
    displayCourses(filteredCourses);
}

function sortCourses(list) {
    if (sortBy.value === "idAscending")
    {
        list.sort(function (a, b)
        {
            return String(a.getId() || "").localeCompare(String(b.getId() || ""));
        });
    }
    else if (sortBy.value === "idDescending")
    {
        list.sort(function (a, b)
        {
            return String(b.getId() || "").localeCompare(String(a.getId() || ""));
        });
    }
    else if (sortBy.value === "titleAscending")
    {
        list.sort(function (a, b)
        {
            return String(a.getTitle() || "").localeCompare(String(b.getTitle() || ""));
        });
    }
    else if (sortBy.value === "titleDescending")
    {
        list.sort(function (a, b)
        {
            return String(b.getTitle() || "").localeCompare(String(a.getTitle() || ""));
        });
    }
    else if (sortBy.value === "earliest")
    {
    list.sort(function (a, b)
    {
        return a.getSemesterValue() - b.getSemesterValue();
    });
}
else if (sortBy.value === "latest")
    {
    list.sort(function (a, b)
    {
        return b.getSemesterValue() - a.getSemesterValue();
    });
}
}

function displayCourses(list)
{
    courseList.innerHTML = "";
    courseDetails.textContent = "Select a course to view its details.";

    if (list.length === 0)
    {
        courseList.textContent = "No courses found.";
    }

    for (let i = 0; i < list.length; i++)
    {
        let course = list[i];

        let button = document.createElement("button");
        button.className = "course";
        button.textContent = course.getId() || "N/A";

        button.addEventListener("click", function ()
        {
            courseDetails.textContent = course.getDetails();
        });

        courseList.appendChild(button);
    }
}
