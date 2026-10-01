import { useEffect, useState } from "react";
import {Navigate} from "react-router-dom";
import { sessionLogin } from "../login/UserSessionFunction.ts";
import Navbar from "./Navbar.tsx";

type ProtectedRouteProps = {
    children: React.ReactNode;
}

export default function ProtectedRoute({children}: ProtectedRouteProps) {
    const [sessionLoginBoolean, setSessionLoginBoolean] = useState<boolean | null>(null);
    const [userName, setUserName] = useState<String>("");

        useEffect(() => {
            async function checkSession() {
                const sessionData = await sessionLogin();
                const userData = await sessionData.json();
                if (sessionData.status === 200) {
                    setSessionLoginBoolean(true)
                    setUserName(userData.name)
                }
            }

            checkSession();
        }, []);

    if (sessionLoginBoolean === null) {
        return <p>Loading...</p>;
    }

    if (!sessionLoginBoolean) {
        return <Navigate to="/login" replace />;
    }

    return (
        <>
            <Navbar userName={userName}/>
            {children}
        </>
    )
}