<div align="center">

# dsh-mailgate

**DSH के लिए मल्टी-प्रोटोकॉल IMAP/SMTP/JMAP ईमेल ब्रिज और `.eml` साक्ष्य आर्काइवर: 163/126/QQ हैंडशेक, `dsh-mask` स्कैन व Fail-Closed स्वीकृति**

> Digital Staff Hub (DSH) `0.3.x / 0.4.x` के लिए निर्मित · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-mail-bridge`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · **हिन्दी** · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## मुख्य विशेषताएँ

- **मल्टी-प्रोटोकॉल और 163/126/QQ समर्थन**: IMAP, SMTP और JMAP का समर्थन करता है तथा 163/126/QQ `IMAP ID` हैंडशेक अंतर्निहित है।
- **डिफ़ॉल्ट रीड-ओनली + दोहरा आउटबाउंड गार्ड**: डिफ़ॉल्ट `readOnly: true` पर `mail_send` छिपा और अवरुद्ध रहता है; राइट मोड में भी `dsh-mask` स्कैन और प्राप्तकर्ता/CC/विषय/अटैचमेंट दिखाने वाली Fail-Closed `ctx.approval` अनिवार्य है।
- **`.eml` साक्ष्य संग्रहण**: `mail_export_eml` पूर्ण MIME हेडर और DKIM/SPF सारांश सहित SHA-256 REP v1 साक्ष्य फ़ाइल बनाता है।
- **ज़ीरो-प्लेनटेक्स्ट प्रमाणीकरण व सीमित सारांश**: `dsh-keyseam` (`perrylinkSecret`) द्वारा होस्ट-साइड क्रेडेंशियल इंजेक्शन और `maxSummaryBytes` (`8192` बाइट्स) सीमा लागू होती है।

## त्वरित शुरुआत

अपने DSH प्रोफ़ाइल में प्लगइन इंस्टॉल करें:

```bash
dsh plugin --profile <name> add dsh-mailgate
```

डिफ़ॉल्ट रीड-ओनली मोड में `mail_list_folders`, `mail_search`, `mail_read_thread`, `mail_download_attachment`, `mail_export_eml` और `mail_draft_create` तुरंत उपयोग किए जा सकते हैं।

## अंतर्निहित टूल्स

| टूल | डिफ़ॉल्ट स्थिति (`readOnly: true`) | उद्देश्य |
| --- | --- | --- |
| `mail_list_folders` | उपलब्ध | IMAP/JMAP फ़ोल्डर सूचीबद्ध करता है (163/126/QQ `IMAP ID` सहित)। |
| `mail_search` | उपलब्ध | प्रेषक, विषय, दिनांक या फ़ोल्डर के आधार पर ईमेल खोजता है। |
| `mail_read_thread` | उपलब्ध | `maxSummaryBytes` सीमा के भीतर थ्रेड सारांश पढ़ता है। |
| `mail_download_attachment` | उपलब्ध | ईमेल अटैचमेंट को लोकल वर्कस्पेस में डाउनलोड करता है। |
| `mail_export_eml` | उपलब्ध | पूर्ण MIME हेडर व DKIM/SPF सारांश सहित `.eml` (SHA-256 REP v1) निर्यात करता है। |
| `mail_draft_create` | उपलब्ध | बिना भेजे ड्राफ़्ट संदेश तैयार करता है। |
| `mail_send` | छिपा हुआ (राइट मोड + स्वीकृति) | `dsh-mask` स्कैन व Fail-Closed `ctx.approval` के बाद SMTP/JMAP से भेजता है। |

## कॉन्फ़िगरेशन

| कुंजी | प्रकार | डिफ़ॉल्ट | विवरण |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | `dsh-mailgate` प्लगइन को सक्षम या अक्षम करता है। |
| `readOnly` | `boolean` | `true` | `mail_send` को छिपाता है और हैंडलर व `tools/pre-execute` दोनों स्तरों पर भेजना रोकता है। |
| `requireMaskScanBeforeSend` | `boolean` | `true` | भेजने से पहले `dsh-mask` संवेदनशील डेटा स्कैन अनिवार्य करता है। |
| `maxSummaryBytes` | `number` | `8192` | मॉडल को लौटाए जाने वाले थ्रेड सारांश की अधिकतम बाइट सीमा। |

विस्तृत विकल्पों के लिए [docs/configuration.md](docs/configuration.md) देखें।

## इकोसिस्टम और सुरक्षा सीमा

- **क्रेडेंशियल व रिडैक्शन समन्वय**: `dsh-keyseam` (`perrylinkSecret`) होस्ट-साइड प्रमाणीकरण संभालता है और `dsh-mask` आउटबाउंड डेटा लीक रोकता है।
- **SSRF सुरक्षा व Fail-Closed**: मेल सर्वर कनेक्शन SSRF-संरक्षित हैं और स्वीकृति न मिलने पर `mail_send` तुरंत रुक जाता है।

## विकास और लाइसेंस

```bash
pnpm run check
```

टाइपचेक, बिल्ड, यूनिट टेस्ट, `G1–G8` गेट और 11-भाषा README सिंक जाँच चलाता है। [docs/MARKET-en.md](docs/MARKET-en.md) व [LICENSE](LICENSE) देखें।
