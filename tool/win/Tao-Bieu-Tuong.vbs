Set sh = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
dir = fso.GetParentFolderName(WScript.ScriptFullName)
Set lnk = sh.CreateShortcut(sh.SpecialFolders("Desktop") & "\Kho bau cua Cuong.lnk")
lnk.TargetPath = "wscript.exe"
lnk.Arguments = """" & dir & "\Kho-Bau.vbs"""
lnk.WorkingDirectory = dir
lnk.IconLocation = dir & "\Kho-Bau.ico"
lnk.Description = "Kho bau cua Cuong - tool tren Win"
lnk.Save
