import {useState, useEffect, type SyntheticEvent, type ReactNode} from "react";
import {
    Container,
    Typography,
    Box,
    Tabs,
    Tab,
    List,
    ListItem,
    ListItemAvatar,
    Avatar,
    ListItemText,
    Button,
    Paper,
    Divider,
    Alert,
    CircularProgress
} from "@mui/material";
import {useNavigate} from "react-router-dom";
import {getInitials, getArchetypeImageUrl} from "../../utils/profileHelpers";
import {useAuth} from "../../features/auth/UseAuth";
import {
    getConnections,
    getIncomingRequests,
    getSentRequests,
    acceptRequest,
    declineRequest,
    removeConnection,
    type ConnectionWithUserResponse,
    type UserSummaryDto
} from "../../api/connections";
import {createOrResumeChat} from "../../api/chats.ts";

function FriendsPage() {
    const {token} = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState(0);

    const [connections, setConnections] = useState<ConnectionWithUserResponse[]>([]);
    const [incomingRequests, setIncomingRequests] = useState<ConnectionWithUserResponse[]>([]);
    const [sentRequests, setSentRequests] = useState<ConnectionWithUserResponse[]>([]);

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchNetworkData = async () => {
        if (!token) return;
        setIsLoading(true);
        setError(null);
        try {
            const [conns, incoming, sent] = await Promise.all([
                getConnections(token),
                getIncomingRequests(token),
                getSentRequests(token)
            ]);

            setConnections(conns);
            setIncomingRequests(incoming);
            setSentRequests(sent);
        } catch (err) {
            setError("Failed to load network data. Please try again later.");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchNetworkData();
    }, [token]);

    const handleTabChange = (_event: SyntheticEvent, newValue: number) => {
        setActiveTab(newValue);
    };

    const handleAccept = async (connectionId: number) => {
        if (!token) return;
        try {
            await acceptRequest(token, connectionId);
            await fetchNetworkData(); // Refresh lists to move user from Incoming to Connections
        } catch {
            setError("Failed to accept request.");
        }
    };

    const handleDecline = async (connectionId: number) => {
        if (!token) return;
        try {
            await declineRequest(token, connectionId);
            await fetchNetworkData();
        } catch {
            setError("Failed to decline request.");
        }
    };

    const handleCancel = async (connectionId: number) => {
        if (!token) return;
        try {
            await removeConnection(token, connectionId);
            await fetchNetworkData();
        } catch {
            setError("Failed to cancel request.");
        }
    };

    const handleRemoveFriend = async (connectionId: number) => {
        if (!token) return;
        if (!window.confirm("Are you sure you want to remove this connection?")) return;

        try {
            await removeConnection(token, connectionId);
            await fetchNetworkData();
        } catch {
            setError("Failed to remove connection.");
        }
    };

    // --- Helper Component ---
    const UserRow = ({
                         user,
                         actionButtons
                     }: {
        user: UserSummaryDto,
        actionButtons: ReactNode
    }) => {
        const initials = getInitials(user.displayName);
        const archetypeFallback = getArchetypeImageUrl(user.archetype || null);

        return (
            <ListItem sx={{px: 0}} secondaryAction={actionButtons}>
                <ListItemAvatar sx={{cursor: 'pointer'}} onClick={() => navigate(`/profile/${user.id}`)}>
                    <Avatar src={user.profilePictureUrl || archetypeFallback}
                            sx={{border: 2, borderColor: 'primary.main'}}>
                        {initials}
                    </Avatar>
                </ListItemAvatar>
                <ListItemText
                    primary={<Typography sx={{fontWeight: 'bold', cursor: 'pointer'}}
                                         onClick={() => navigate(`/profile/${user.id}`)}>{user.displayName}</Typography>}
                    secondary={`${user.archetype || 'Unknown'} • ${user.city || 'Somewhere'}`}
                />
            </ListItem>
        );
    };

    return (
        <Container maxWidth="sm" sx={{py: 4}}>
            <Typography variant="h4" component="h1" gutterBottom sx={{fontWeight: 'bold'}}>
                Network
            </Typography>

            {error && <Alert severity="error" sx={{mb: 2}}>{error}</Alert>}

            <Paper elevation={2} sx={{borderRadius: 2, overflow: 'hidden'}}>
                <Tabs
                    value={activeTab}
                    onChange={handleTabChange}
                    variant="fullWidth"
                    sx={{borderBottom: 1, borderColor: 'divider', bgcolor: 'background.default'}}
                >
                    <Tab label={`Connections (${connections.length})`}/>
                    <Tab label={`Incoming (${incomingRequests.length})`}/>
                    <Tab label={`Sent (${sentRequests.length})`}/>
                </Tabs>

                <Box sx={{p: 2, minHeight: '60vh'}}>
                    {isLoading ? (
                        <Box sx={{display: 'flex', justifyContent: 'center', mt: 10}}>
                            <CircularProgress/>
                        </Box>
                    ) : (
                        <List>
                            {/* TAB 0: CONNECTIONS */}
                            {activeTab === 0 && (
                                connections.length === 0 ?
                                    <Typography color="text.secondary" sx={{textAlign: 'center', mt: 4}}>No connections
                                        yet. Go to Discovery to find people!</Typography> :
                                    connections.map(conn => (
                                        <Box key={conn.id}>
                                            <UserRow
                                                user={conn.user}
                                                actionButtons={
                                                    <Box>
                                                        <Button variant="contained" size="small" sx={{mr: 1}}
                                                                onClick={async () => {
                                                                    const chat = await createOrResumeChat( token, conn.user.id);
                                                                    if ("id" in chat) {
                                                                        navigate(`/chats/${chat.id}`);
                                                                    }
                                                                }}>
                                                            Message
                                                        </Button>
                                                        <Button variant="outlined" color="error" size="small"
                                                                onClick={() => handleRemoveFriend(conn.id)}>
                                                            Remove
                                                        </Button>
                                                    </Box>
                                                }
                                            />
                                            <Divider component="li"/>
                                        </Box>
                                    ))
                            )}

                            {/* TAB 1: INCOMING REQUESTS */}
                            {activeTab === 1 && (
                                incomingRequests.length === 0 ?
                                    <Typography color="text.secondary" sx={{textAlign: 'center', mt: 4}}>No pending
                                        incoming requests.</Typography> :
                                    incomingRequests.map(conn => (
                                        <Box key={conn.id}>
                                            <UserRow
                                                user={conn.user}
                                                actionButtons={
                                                    <Box>
                                                        <Button variant="contained" color="success" size="small"
                                                                sx={{mr: 1}}
                                                                onClick={() => handleAccept(conn.id)}>Accept</Button>
                                                        <Button variant="outlined" color="error" size="small"
                                                                onClick={() => handleDecline(conn.id)}>Decline</Button>
                                                    </Box>
                                                }
                                            />
                                            <Divider component="li"/>
                                        </Box>
                                    ))
                            )}

                            {/* TAB 2: SENT REQUESTS */}
                            {activeTab === 2 && (
                                sentRequests.length === 0 ?
                                    <Typography color="text.secondary" sx={{textAlign: 'center', mt: 4}}>No pending sent
                                        requests.</Typography> :
                                    sentRequests.map(conn => (
                                        <Box key={conn.id}>
                                            <UserRow
                                                user={conn.user}
                                                actionButtons={
                                                    <Button variant="outlined" color="warning" size="small"
                                                            onClick={() => handleCancel(conn.id)}>
                                                        Cancel
                                                    </Button>
                                                }
                                            />
                                            <Divider component="li"/>
                                        </Box>
                                    ))
                            )}
                        </List>
                    )}
                </Box>
            </Paper>
        </Container>
    );
}

export default FriendsPage;