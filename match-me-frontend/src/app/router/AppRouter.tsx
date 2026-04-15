import {Navigate, Route, Routes} from "react-router-dom";
import BioPage from "../../pages/bio/BioPage.tsx";
import ChatsPage from "../../pages/chats/ChatsPage.tsx";
import FriendsPage from "../../pages/friends/FriendsPage.tsx";
import LoginPage from "../../pages/login/LoginPage.tsx";
import ProfilePage from "../../pages/profile/ProfilePage.tsx";

function AppRouter() {
    return (
            <Routes>
                <Route path="/" element={<Navigate to="/profile" replace  />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/bio" element={<BioPage />} />
                <Route path="/chats" element={<ChatsPage />} />
                <Route path="/friends" element={<FriendsPage />} />
                <Route path="*" element={<Navigate to="/profile" replace />} />
            </Routes>
    );
}
export default AppRouter;