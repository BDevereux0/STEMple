import {useState} from "react";
import {useNavigate} from "react-router-dom";

type NavbarProps = {
    userName: String
}

export default function Navbar({userName}: NavbarProps) {

    const [isLearnClicked, setIsLearnClicked] = useState(false);

    const navigate = useNavigate()
    return(
        <>
            <div className="container">
                <h1>Welcome to your dashboard {userName} </h1>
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

