import { useEffect, useState } from "react";
import {Navigate} from "react-router-dom";
import { sessionLogin } from "../login/UserSessionFunction.ts";

type ProtectedRouteProps = {
    children: React.ReactNode;
}

export default function ProtectedRoute({children}: ProtectedRouteProps) {
    const [sessionLoginBoolean, setSessionLoginBoolean] = useState<boolean | null>(null);


        useEffect(() => {
            async function checkSession() {
                const sessionData = await sessionLogin();

                if (sessionData.status === 200) {
                    setSessionLoginBoolean(true)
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

    return children;
}