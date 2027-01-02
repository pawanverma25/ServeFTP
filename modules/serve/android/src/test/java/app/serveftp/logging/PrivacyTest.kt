package app.serveftp.logging

import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class PrivacyTest {
    @Test
    fun interruptedExportsExpireOnReopen() {
        for (name in listOf("ServeFTP-123.txt", "ServeFTP-123.json")) {
            assertTrue(Privacy.expired(name, 600000))
            assertFalse(Privacy.expired(name, 599999))
        }
        assertFalse(Privacy.expired("other.txt", 900000))
    }

    @Test
    fun rejectFreeTextBeforePersistence() {
        assertTrue(Privacy.safe("Transfer", "Upload closed · 42 bytes"))
        assertFalse(Privacy.safe("Transfer", "Upload closed · private"))
        assertFalse(Privacy.safe("Unknown", "Opened"))
    }
}
