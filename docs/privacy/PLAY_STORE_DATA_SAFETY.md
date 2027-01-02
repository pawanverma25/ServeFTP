# Play Console review worksheet

Use the [Data safety definitions](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en) and [User Data policy](https://support.google.com/googleplay/android-developer/answer/10144311?hl=en). Recheck for all distributed versions, countries and SDK configurations before signing the declaration.

| Question | Candidate answer and required evidence |
| --- | --- |
| Accounts | No app account creation. Server login credentials are local configuration. |
| Developer collection | No automatic developer collection identified. Verify the actual Play artifact and SDK traffic before declaring none. |
| Local history and settings | Local processing alone is excluded. Reassess if any remote diagnostics, sync or backup is enabled. |
| File transfer | Evaluate files, photos, video, audio, metadata and identifiers exchanged with clients. Confirm only endpoints can read the content before relying on the end-to-end encryption exclusion. Transport encryption by itself is insufficient evidence. |
| Sharing | Assess user-directed transfers and Android export separately. Confirm the user expects each recipient and scope, including repeated remote downloads. A sharing exception does not automatically exempt collection. |
| Permissions | Wi-Fi and older hotspot permission prompts do not establish location collection. Verify no location readings or derived location leave the device. |
| Encryption | Verify both protocols require encrypted data and authentication. Do not extend this claim to unrelated receiving apps. |
| Deletion | Logs can be cleared. Delete app data resets Android storage. Explain separately how to contact the publisher about support correspondence. |
| Advertising | No advertising integration identified. Confirm final dependency inventory. |

Do not submit a blanket no-data answer if SDK transmissions or transfer exceptions remain unresolved. If information is reportable, select its actual types, purposes, optionality, processing duration and destinations. Keep reviewed evidence with the release record.
