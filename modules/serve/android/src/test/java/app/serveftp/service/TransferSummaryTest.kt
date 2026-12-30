package app.serveftp.service

import org.junit.Assert.assertEquals
import org.junit.Test

class TransferSummaryTest {
    @Test
    fun speedUsesActualSampleIntervalAndDecimalUnits() {
        assertEquals("0 B/s", speed(1000, 0))
        assertEquals("0 B/s", speed(-5, 2000))
        assertEquals("500 B/s", speed(1000, 2000))
        assertEquals("1.5 kB/s", speed(4500, 3000))
        assertEquals("1.0 MB/s", speed(2000000, 2000))
    }

    @Test
    fun summaryUsesConnectionCountsOnly() {
        assertEquals("Waiting for connections", connectionSummary(0))
        assertEquals("1 connection", connectionSummary(1))
        assertEquals("2 connections", connectionSummary(2))
    }
}
