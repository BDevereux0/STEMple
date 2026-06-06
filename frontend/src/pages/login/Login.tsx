import {useState} from "react";
import type { SubmitEvent} from "react";
import "./login.css"
import "./loginAPI.ts"
import {login} from "./loginAPI.ts";
import { useNavigate} from "react-router-dom";

export default function Login() {
    //hook
    const [name, setName] = useState("")
    const [signInPassword, setSignInPassword] = useState("")
    const [signUpName, setSignUpName] = useState("")
    const [password, setPassword] = useState("")
    //e represents an event object. GPT says that when a user presses submit
    //REACT intercepts the submit call and this method is called by something which passes in an
    //event object.

    const navigate = useNavigate();
     async function handleUserSignIn(e: SubmitEvent<HTMLFormElement>) {
         e.preventDefault()

         let authResponse = await login(name, signInPassword);
         console.log(authResponse)
         if (authResponse.status ===200) {
             navigate("/dashboard")
         }else {
             //handle "user credentials not valid" with a textbox or smth. what no time does to a mfr.
         }

     }

    function handleUserSignUp(e: SubmitEvent<HTMLFormElement>){
        e.preventDefault();
        console.log(signUpName)
        console.log(password)
    }

    return (
        <>
            <div>Welcome to STEMple</div>
            <form onSubmit={handleUserSignIn}>
                <input value={name}
                       onChange={e => setName(e.target.value)}/>
                <input value={signInPassword}
                       onChange={e=> setSignInPassword(e.target.value)}
                />
                <button type="submit">Submit</button>
            </form>


            <form onSubmit={handleUserSignUp}>
                <div>Sign up?</div>
                <input value={signUpName}
                       onChange={e => setSignUpName(e.target.value)}/>
                <input value={password}
                       onChange={e => setPassword(e.target.value)}/>

                <button type="submit">Sign Up</button>


            </form>
        </>
    );

}
