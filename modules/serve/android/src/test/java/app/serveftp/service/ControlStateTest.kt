package app.serveftp.service

import app.serveftp.server.ControlState
import app.serveftp.server.controlState
import org.junit.Assert.assertEquals
import org.junit.Test

class ControlStateTest {
    @Test
    fun setupAndIdleStopsAreNotFailures() {
        assertEquals(ControlState.SETUP, controlState(false, false, false, "Error"))
        assertEquals(ControlState.OFF, controlState(true, false, false, "Idle shutdown"))
        assertEquals(ControlState.OFF, controlState(true, false, false, ""))
        assertEquals("Needs attention", controlState(true, false, false, "Error").subtitle(2))
    }

    @Test
    fun onlyOnlineTileShowsConnections() {
        assertEquals("Starting…", controlState(true, true, false, "").subtitle(1))
        val state = controlState(true, true, true, "")
        assertEquals("On", state.subtitle(0))
        assertEquals("1 connection", state.subtitle(1))
        assertEquals("2 connections", state.subtitle(2))
        assertEquals("Stop sharing", state.action)
    }
}
