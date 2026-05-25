import { Route, Routes} from "react-router-dom";
import WelcomePage from "../../pages/welcome/WelcomePage.tsx";
import BioPage from "../../pages/bio/BioPage.tsx";
import ChatsPage from "../../pages/chats/ChatsPage.tsx";
import FriendsPage from "../../pages/friends/FriendsPage.tsx";
import LoginPage from "../../pages/login/LoginPage.tsx";
import ProfilePage from "../../pages/profile/ProfilePage.tsx";
import DiscoveryPage from "../../pages/discovery/DiscoveryPage.tsx";
import ProtectedRoute from "./ProtectedRoute.tsx";
import AuthenticatedLayout from "../../components/layout/AuthenticatedLayout.tsx";
import PublicProfilePage from "../../pages/profile/PublicProfilePage.tsx";
import OnboardingProvider from "../../features/onboarding/OnboardingProvider.tsx";
import RequireOnboardingComplete from "./RequireOnboardingComplete.tsx";
import NotFoundRoute from "./NotFoundRoute.tsx";

function AppRouter() {
    return (
        <Routes>
            <Route path="/" element={<WelcomePage/>}/>
            <Route path="/login" element={<LoginPage/>}/>
            <Route element={<ProtectedRoute/>}>
                <Route element={
                    <OnboardingProvider>
                        <AuthenticatedLayout/>
                    </OnboardingProvider>
                }>
                    <Route path="/profile" element={<ProfilePage/>}/>
                    <Route path="/profile/:id" element={<PublicProfilePage/>}/>
                    <Route path="/bio" element={<BioPage/>}/>

                    <Route element={<RequireOnboardingComplete/>}>
                        <Route path="/chats" element={<ChatsPage/>}/>
                        <Route path="/chats/:chatId" element={<ChatsPage/>}/>
                        <Route path="/friends" element={<FriendsPage/>}/>
                        <Route path="/discovery" element={<DiscoveryPage/>}/>
                    </Route>
                </Route>
            </Route>
            <Route path="*" element={<NotFoundRoute/>}/>
        </Routes>
    );
}

export default AppRouter;
