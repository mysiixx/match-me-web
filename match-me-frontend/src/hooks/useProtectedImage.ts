import {useAuth} from "../features/auth/UseAuth.tsx";
import {useEffect, useState} from "react";
import {authenticatedRequest} from "../api/request.ts";


function useProtectedImage(url: string | undefined) {
    const auth = useAuth();
    const [profileImageUrl, setProfileImageUrl] = useState("");

    useEffect(() => {
        async function loadImage() {
            if (auth.token) {
                const blob =  authenticatedRequest( url, "GET", auth.token, "blob");

                setProfileImageUrl(URL.createObjectURL(await blob));
            }
             }
        void loadImage();
    }, [auth]);

return profileImageUrl;
}

export default useProtectedImage;