import {sessionLogin} from "../login/UserSessionFunction.ts";
import {useEffect, useState} from "react";
import "./dashboardStylesheet.css"
import  {useNavigate} from "react-router-dom";

export function DisplayDashboard() {
    const [userName, setUsername] = useState("");
    const [isLearnClicked, setIsLearnClicked] = useState(false);
    const navigate = useNavigate()

    useEffect(() => {
        console.log("working")
        async function loadUser() {
            let response = await sessionLogin();
            let userData = await response.json();
            let userName = userData.name;
            setUsername(userName);
        }
        loadUser()
    }, [])
    console.log(userName)
    return (
        <>
            <div className="container">
                <h1>Welcome to your dashboard {userName}!</h1>
                <div>
                <button
                    className="buttonColor"
                    onClick={()=> setIsLearnClicked(prevState => !prevState)}
                    >Learn
                    {isLearnClicked ? " ▼" : " ▲"}
                </button>

                {isLearnClicked && (
                    <div className="learn-menu">
                        <button>Computer Science</button>
                        <button>Math</button>
                        <button>Science</button>
                    </div>
                )}
                </div>
                <button
                onClick={()=> navigate("/notes")}

                >Notes
                </button>
                <button>logout</button>
            </div>
        </>

    )
}