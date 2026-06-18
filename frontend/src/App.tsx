import "./App.css";
import { Routes, Route} from "react-router-dom";
import Login from "./pages/login/Login.tsx";
import {Display404} from "./pages/fileNotFound/display404.tsx";
import {DisplayDashboard} from "./pages/dashboard/Dashboard.tsx";
import ProtectedRoute from "./pages/dashboard/ProtectedRouteDashboard.tsx";
import NotePage from "./pages/notePage/Notes.tsx";

function App() {
    //this is a prop, which are values/data passed into a component. React passes them as an object parameter
    // Java ex. public void foo(boolean isAuthenticated)

    return (
        <Routes>
            <Route path="/login" element={<Login/>} />
            <Route path="*" element={<Display404/>}/>
            <Route path={"/dashboard"}
                   element={
                <ProtectedRoute>
                   <DisplayDashboard/>
                </ProtectedRoute>
                   }
            ></Route>
            <Route path={"/notes"}
                   element={
                <ProtectedRoute>
                    <NotePage/>
                </ProtectedRoute>
                   }
           ></Route>

        </Routes>
    );
}

export default App;
