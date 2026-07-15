#Persistent
SetTitleMatchMode, 2

server := "http://YOURSERVER/"   ; change to your server
sessionFile := "C:\ucc_session.txt"

SetTimer, CheckSession, 5000
return


CheckSession:

if !FileExist(sessionFile)
    return

FileRead, sessionId, %sessionFile%

sessionId := Trim(sessionId)

if (sessionId = "")
    return

url := server . "session_remaining.php?id=" . sessionId

tempFile := A_Temp . "\ucc_status.json"

UrlDownloadToFile, %url%, %tempFile%

FileRead, json, %tempFile%

; detect kicked
if InStr(json, """kicked"":true")
{
    LockPC()
    return
}

; detect time expired
RegExMatch(json, """remaining"":\s*([0-9]+)", m)

remaining := m1

if (remaining <= 0)
{
    LockPC()
}

return


LockPC:
DllCall("LockWorkStation")
ExitApp
return