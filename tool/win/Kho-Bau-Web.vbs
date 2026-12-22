' Nut tren web goi file nay: bat tool ngam, trang web tu chuyen sang tool nen khong mo them cua so
Set sh = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
dir = fso.GetParentFolderName(WScript.ScriptFullName)
sh.CurrentDirectory = dir
sh.Environment("PROCESS")("KB_NOWINDOW") = "1"
sh.Run "cmd /c """ & dir & "\Kho-Bau-App.bat""", 0, False
