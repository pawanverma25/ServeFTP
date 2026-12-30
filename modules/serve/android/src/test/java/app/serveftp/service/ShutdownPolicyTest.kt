package app.serveftp.service

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class ShutdownPolicyTest {
    @Test
    fun networkLossAlwaysStopsSharing() {
        assertEquals("Network disconnected", shutdownReason(false, 0, 0))
        assertEquals("Network disconnected", shutdownReason(false, 1, 60000))
    }

    @Test
    fun timeoutUsesMinutesAndHonorsDisabledSetting() {
        assertNull(shutdownReason(true, 0, Long.MAX_VALUE))
        assertNull(shutdownReason(true, 2, 119999))
        assertEquals("Idle shutdown", shutdownReason(true, 2, 120000))
    }
}
