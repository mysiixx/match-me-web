import Box from '@mui/material/Box';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import { useState } from 'react';

import RecommendationsTab from './components/RecommendationsTab';
import ConnectionsTab from './components/ConnectionsTab';
import RequestsTab from './components/RequestsTab';


function FriendsPage() {
    const [tab, setTab] = useState(0);

    return (
        <Box>
            <Tabs value={tab} onChange={(_, value) => setTab(value)}>
                <Tab label="Recommendations" />
                <Tab label="Connections" />
                <Tab label="Requests" />
            </Tabs>

            <Box>
                {tab === 0 && <RecommendationsTab />}
                {tab === 1 && <ConnectionsTab />}
                {tab === 2 && <RequestsTab />}
            </Box>
        </Box>

    );
}

export default FriendsPage;