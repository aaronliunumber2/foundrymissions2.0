# Exports published missions from the old FoundryMissions SQL Server database to
# src/data/missions.json. Read-only. Only author display names are exported:
# no emails, password hashes or other account data.
param([string]$Server = 'localhost', [string]$Database = 'foundrymissions')

$ErrorActionPreference = 'Stop'
$connection = New-Object System.Data.SqlClient.SqlConnection "Server=$Server;Database=$Database;Integrated Security=True;ApplicationIntent=ReadOnly"
$connection.Open()

function Get-Rows([string]$query) {
    $command = $connection.CreateCommand()
    $command.CommandText = $query
    $reader = $command.ExecuteReader()
    $rows = New-Object System.Collections.ArrayList
    while ($reader.Read()) {
        $row = @{}
        for ($i = 0; $i -lt $reader.FieldCount; $i++) { $row[$reader.GetName($i)] = $reader.GetValue($i) }
        [void]$rows.Add($row)
    }
    $reader.Close()
    return , $rows
}

$missions = Get-Rows @'
SELECT m.Id, m.MissionLink, m.Name, m.CrypticId, m.Description, m.Length, m.Faction, m.MinimumLevel,
       CONVERT(varchar(10), m.DateLastUpdated, 23) AS Updated, u.CrypticTag AS Author
FROM Missions m JOIN AspNetUsers u ON u.Id = m.Author_Id
WHERE m.Status = 2 ORDER BY m.Id
'@
$images = Get-Rows 'SELECT MissionId, Filename AS Value FROM MissionImages ORDER BY MissionId, [Order]'
$videos = Get-Rows 'SELECT MissionId, YoutubeVideoId AS Value FROM YoutubeVideos ORDER BY MissionId, [Order]'
$tags = Get-Rows 'SELECT x.Mission_Id AS MissionId, t.TagName AS Value FROM MissionTagTypeMissions x JOIN MissionTagTypes t ON t.Id = x.MissionTagType_Id ORDER BY x.Mission_Id, t.Id'
$connection.Close()

function Select-Values($rows, $id) { return , @($rows | Where-Object { $_.MissionId -eq $id } | ForEach-Object { [string]$_.Value }) }

# Videos that no longer exist on YouTube.
$deletedVideos = [IO.File]::ReadAllText([IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\src\data\deleted-videos.json'))) | ConvertFrom-Json
$videos = @($videos | Where-Object { $deletedVideos -cnotcontains $_.Value })

$usedLinks = @{}
$result = foreach ($m in $missions) {
    # Two missions share a link; the later one gets a faction suffix.
    $link = $m.MissionLink
    if ($usedLinks.ContainsKey($link)) { $link = "$link-" + @('federation', 'klingon')[$m.Faction] }
    $usedLinks[$link] = $true
    [ordered]@{
        id = $m.Id; link = $link; name = $m.Name; author = $m.Author; crypticId = $m.CrypticId
        faction = $m.Faction; length = $m.Length; minLevel = $m.MinimumLevel; updated = $m.Updated
        description = ($m.Description -replace "`r`n", "`n").Trim()
        tags = Select-Values $tags $m.Id; videos = Select-Values $videos $m.Id; images = Select-Values $images $m.Id
    }
}

$path = Join-Path $PSScriptRoot '..\src\data\missions.json'
[IO.File]::WriteAllText([IO.Path]::GetFullPath($path), (ConvertTo-Json @($result) -Depth 5))
"Exported $(@($result).Count) missions"
