import { useAuth } from "../features/auth/UseAuth.tsx";
import { useEffect, useRef, useState } from "react";
import { authenticatedRequest } from "../api/request.ts";


function useProtectedImage(url: string | undefined) {
    const accessToken = useAuth().accessToken;
    const [profileImageUrl, setProfileImageUrl] = useState<string | undefined>(undefined);
    const objectUrlRef = useRef<string | undefined>(undefined);

    useEffect(() => {
        // Without a token or image URL, there is nothing to fetch.
        if (accessToken == null || url == null) {
            setProfileImageUrl(undefined);
            return;
        }

        // Track whether this effect is still current before updating state.
        let isActive = true;
        // Keep a reference to the generated object URL so it can be revoked later.
        let objectUrl: string | null = null;
        const activeUrl = url;
        const activeToken = accessToken;

        async function loadImage() {
            try {
                // Protected image endpoints require an authenticated fetch.
                objectUrl = URL.createObjectURL(await authenticatedRequest(activeUrl, "GET", activeToken, "blob"));
            } catch (error) {
                if (isActive) setProfileImageUrl(undefined);
                if (error instanceof Error) {
                    console.log(error.message);
                } else {
                    console.log("Unknown Error");
                }
            } finally {
                // Only publish the object URL if the hook instance is still mounted.
                if (isActive && objectUrl) {
                    objectUrlRef.current = objectUrl;
                    setProfileImageUrl(objectUrl);
                }
            }
        }

        void loadImage();

        // Revoke the temporary browser URL when the effect is replaced or unmounted.
        return () => {
            isActive = false;
        };
    }, [accessToken, url]);

    useEffect(() => {
        return () => {
            if (objectUrlRef.current) {
                //URL.revokeObjectURL(objectUrlRef.current);
            }
        };
    }, []);


    return profileImageUrl;
}

export default useProtectedImage;
