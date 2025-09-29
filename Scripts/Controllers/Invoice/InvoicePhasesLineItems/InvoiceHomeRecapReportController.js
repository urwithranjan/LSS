lssMvcApp.controllerProvider.register("InvoiceHomeRecapReportCtrl", ['$scope', '$controller', '$timeout', '$filter', 'commonLssService', '$sce', '$location', function ($scope, $controller, $timeout, $filter, commonLssService, $sce, $location) {
    updateTokens();
    commonLssService.setTitle("Invoice Recap Report");
    $scope.Labels = commonLssService.getCurrentLabels();
    var profileData = localStorageService.get("userProfileData");
    var InvoiceId;
    var ReportAttachment = "";

    //LSS-5588-Start
    $scope.ShowReconVersionDiv = false;
    $scope.versionNo = -1; //LSS-5641: Fixed issue for old invoices showing current date as recon date, in Home page.
    $scope.rconVersions = 1;
    if (localStorageService.get("OpenReconFromHome") == "true") {
        $scope.isOpenReconFromHome = true;
        $scope.Labels.TitleRecap = 'Recon Recap Letter';
    }
    else {
        $scope.isOpenReconFromHome = false;
        $scope.Labels.TitleRecap = 'Recap Letter';
    }
    localStorageService.remove("OpenReconFromHome");
    //LSS-5588-End
    $scope.IsInvoiceHome = $location.path().indexOf("InvoiceHome") > 0;
    
    if (typeof (localStorageService.get("InvoiceForMatter")) !== 'undefined' && localStorageService.get("InvoiceForMatter") !== null) {
        InvoiceId = localStorageService.get("InvoiceForMatter");
        localStorageService.add("InvoiceForMatter", null);
    }
    else if (typeof (localStorageService.get("invoiceResult")) == 'undefined' || localStorageService.get("invoiceResult") == null) {
        InvoiceId = localStorageService.get("selectedinvoices");
    }
    else {
        InvoiceId = localStorageService.get("invoiceResult");
        localStorageService.remove("invoiceResult");
    }

    $scope.emailObject = {
        Labels: {
            SendButton: $scope.Labels.SendLbl,
            PrintButton: $scope.Labels.PrintLbl,
            To: $scope.Labels.ToLbl,
            CC: $scope.Labels.CCLbl,
            BCC: $scope.Labels.lblBCC,
            Subject: $scope.Labels.SubjectLbl,
            TextEntryArea: $scope.Labels.BodyLbl,
            IncludeReceipts: $scope.Labels.IncludeReceiptsLbl
        },
        Flags: {
            ShowPrintButton: true,
            ShowCloseButton: false,
            IsReceiptsExists: false,
            MailSend: true,
            DirAddrs: true
        },
        MailTo: "",
        MailCC: "",
        MailBCC: "",
        Subject: "",
        MailNotes: "",
        InvoiceId: InvoiceId
    }

    var notesval = "";
    
    if (localStorageService.get("ReconsiderationLetterEmailWithNotes") === "InternalNotes") {
        notesval = "InternalNotes";
    }
    else { if (localStorageService.get("ReconsiderationLetterEmailWithNotes") === "Notes") { notesval = "Notes";} }

    var sReturn;
    var AttachReceipts;

    $scope.showMail = function () {
        $scope.showMailPanel = true;
        SetFocus('ToMail', 1000, 1);
    }

    // var url = window.location.hash;
    //var Ids = url.substring(url.lastIndexOf('/') + 1);
    //InvoiceId = Ids.split(",")[3];

    //var profileData = localStorageService.get("userProfileData");
    var separator = "|";
    var msgEmailTo = "";
    var newWindow = null;
    $scope.DisplayPrevRecapRptInTab = 'N';
    //$.ajax({
    //    url: getsystemparentcoAPI,
    //    data: {
    //        envId: localStorageService.get("userProfileData").EnvId
    //    },
    //    dataType: "json",
    //    async: false,
    //    success: function (result) {
    //        $scope.DisplayPrevRecapRptInTab = result[0].DisplayPrevRecapRptInTab;
    //    }
    //});
    var systemParentCoOptions = commonLssService.getSystemParentCompanyOptions();
    $scope.DisplayPrevRecapRptInTab = systemParentCoOptions[0].DisplayPrevRecapRptInTab;

    //if ($scope.DisplayPrevRecapRptInTab == 'Y') {
    //    newWindow = window.open("", "_blank");
    //    if (newWindow != null) {
    //        var title = document.createElement('title');
    //        if ($scope.isOpenReconFromHome)
    //            title.appendChild(document.createTextNode('Preview Recon Recap: Invoice No: ' + InvoiceId + ''));
    //        else
    //            title.appendChild(document.createTextNode('Preview Recap: Invoice No: ' + InvoiceId + ''));
    //        newWindow.document.head.appendChild(title);
    //    }
    //}

    $scope.OnLoadReconReportWithVersion = function () {
        $scope.ShowReconVersionDiv = false;
        $scope.versionNo = $("input[name='rconVersions']:checked").val()
        buildReconLetter();
    }

    function GetReconsiderationVersions(InvoiceId) {
        var Versions;
        $.ajax({
            url: GetReconVersionsAPI,
            data: {
                envId: profileData.EnvId,
                InvoiceId: InvoiceId,
            },
            dataType: "json",
            async: false,
            success: function (result) {
                Versions = result;
            }
        });
        return Versions;
    }

    function buildReconLetter() {
        kendo.ui.progress($(document.body), true);
        $.ajax({
            url: BuildInvoiceRecapLetterRcoAPI,
            data: {
                iEnvId: profileData.EnvId,
                invoiceId: InvoiceId,
                firstname: profileData.FirstName,
                lastname: profileData.LastName,
                phoneno: "",
                phase: "RCO", //LSS-5592 - Changes made to set correct recon date in Subsequent Copy
                notes: notesval,
                versionno: $scope.versionNo,
                Url: invoiceReportEmailUrl,
                EmployeeId: localStorageService.get("userProfileData").EmployeeId,
                Letterheading: "RCO",
                frmInvPhaseHome: "",
                calledBy: "Subsequent"
            },
            dataType: "json",
            async: true,
            success: function (result) {
                if (result != null) {
                    var returnArray = result.split(separator);
                    AssignReportContent(returnArray);
                }
            }
        });
    }

    function buildRecapLetter() {        
        kendo.ui.progress($(document.body), true);
        $.ajax({
            url: BuildInvoiceRecapLetterAPI,
            data: {
                iEnvId: profileData.EnvId,
                invoiceId: InvoiceId,
                firstname: profileData.FirstName,
                lastname: profileData.LastName,
                phoneno: "",
                phase: "Subsequent",
                notes: notesval,
                versionno: "",
                Url: invoiceReportEmailUrl,
                EmployeeId: localStorageService.get("userProfileData").EmployeeId,
                additionalInfo: "",
                flag: "1"
            },
            dataType: "json",
            async: true,
            success: function (result) {
                if (result != null) {
                    var returnArray = result.split(separator);
                    AssignReportContent(returnArray);
                }
            }
        });
    }

    function CheckExpenseReceiptAttached() {
        //Check Expense Receipt attached for invoice
        $.ajax({
            url: CheckforReceiptAttachedAPI,
            data: {
                envId: profileData.EnvId,
                InvoiceId: InvoiceId,
            },
            dataType: "json",
            async: true,
            success: function (result) {
                if (result == 'Y') {
                    $scope.emailObject.Flags.ShowIncludeReceipts = true;
                    $scope.emailObject.Flags.IsReceiptsExists = true;
                }
                else {
                    $scope.emailObject.Flags.ShowIncludeReceipts = false;
                    $scope.emailObject.Flags.IsReceiptsExists = false;
                }
                //if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                //    $scope.$apply();
                //}

            },
            fail: function (result) {

            }

        });
        //// End Check Expense Receipt attached for invoice

    }

    if ($scope.isOpenReconFromHome === true) {
        var versions = GetReconsiderationVersions(InvoiceId);
        $scope.RconVersionList = versions;
        if (versions.length > 1) {
            $scope.ShowReconVersionDiv = true;
        } else {
            buildReconLetter();
        }
    }
    else {
        CheckExpenseReceiptAttached();
        buildRecapLetter();
    }

    //$scope.CCMail = ""
    //$scope.BCCMail = "";

    function AssignReportContent(returnArray) {
        if (returnArray[0] != "OK")
            aLetterError = returnArray;
        else {
            if (returnArray.length === 6 && $scope.isOpenReconFromHome) {
                $scope.ReportContent = $sce.trustAsHtml(returnArray[1]);
                //$scope.BCCMail = "";
                ReportAttachment = returnArray[3];
                $scope.emailObject.Subject = returnArray[5];
                //DownloadReport(returnArray[1]);
            }
            else if (returnArray.length === 5) {
                $scope.ReportContent = $sce.trustAsHtml(returnArray[1]);
                //$scope.BCCMail = "";
                $scope.emailObject.Subject = returnArray[4];
                //DownloadReport(returnArray[1]);
            } else {
                $scope.ReportContent = $sce.trustAsHtml(returnArray[1]);
                $scope.emailObject.Subject = returnArray[4];
                //DownloadReport(returnArray[1]);
            }
        }
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
        kendo.ui.progress($(document.body), false);
        if ($scope.DisplayPrevRecapRptInTab == "Y")
        {
            $scope.PrintReport(true);
        }
    }

    //function isValidEmailAddress(emailAddress) {
    //    var rc = true;
    //    var emailAddrArray = emailAddress.split(new RegExp("[,;]"));
    //    var len_emailAddr = emailAddrArray.length;
    //    for (var ij = 0; ij < len_emailAddr; ij++) {
    //        if (isValidEmailAddress1(emailAddrArray[ij]) === false) {
    //            rc = false;
    //        }
    //    }
    //    return rc;
    //}

    //function isValidEmailAddress1(emailPart) {

    //    var re = /^.+@[a-zA-Z0-9_-]+.+(\.\w+)+$/;
    //    var count = 0;
    //    var cntReg = 0;
    //    if (re.test(emailPart.replace(/^\s+|\s+$/g, "")) == true) {
    //        for (cntReg = 0; cntReg < emailPart.length; cntReg++) {
    //            if (emailPart.charAt(cntReg) === '@')
    //                count = count + 1;
    //            if (count > 1)
    //                break;
    //        }
    //        if (count > 1) return false;
    //        else return true;
    //    }
    //    else
    //        return false;
    //}

    $scope.closeReport = function () {
        $scope.showMailPanel = false;

    };

    $scope.PrintReport = function (NoPrintDialog) {
        var printContents = $scope.ReportContent;
        var title = "";
        if ($scope.isOpenReconFromHome)
            title = 'Preview Recon Recap: Invoice No: ' + InvoiceId + '';
        else
            title = 'Preview Recap: Invoice No: ' + InvoiceId + '';

        var printWindow = window.open('InvoiceReportBody', '_blank');
        printWindow.document.open();
        printWindow.document.write('<html><head><title>' + title + '</title></head><body>');
        printWindow.document.write('<style>@media print {.no-print { display: none !important;}}</style><div><button onclick="window.print();" class="no-print">Print</button></div>' + printContents + '</body></html>');
        if (NoPrintDialog == undefined) {
            printWindow.print();
            printWindow.document.close();
        }
    }

    $scope.SendEmailMatterSummaryReport = function () {
        //let bMailSend = $('#btnMail').prop('disabled');
        
        if ($scope.emailObject.Flags.MailSend == true) {
            //$('#btnMail').prop('disabled', true);
            $scope.emailObject.Flags.MailSend = false;
            //var ReportHeader = $("#ReportHeader")[0];
            //var mailFrom = $("#ReportHeader").find("#fromMail")[0];
            //var mailTo = $("#ReportHeader").find("#toMail")[0];
            //var mailCC = $("#ReportHeader").find("#cCMail")[0];
            //var mailBCC = $("#ReportHeader").find("#BcCMail")[0];
            //var mailSubject = $("#ReportHeader").find("#SubjectMail")[0];
            //mailFrom.val = localStorageService.get("userProfileData").UserEmail;
            //var validator = commonLssService.EmailValidation(ReportHeader, mailFrom, mailTo, mailCC, mailBCC, mailSubject);
            if (true == true) {
                var IsReceiptAttached;
                var PdfIndicator;
                var subject = $scope.emailObject.Subject; //$("#SubjectMail").val();
                var ToAddr = $scope.emailObject.MailTo; //$("#toMail").val();
                var CCAddr = $scope.emailObject.MailCC; //$("#cCMail").val();
                var EmailText = $scope.emailObject.MailNotes; //$scope.EmailText;
                var addinfoVal = $("#txtAddnInfo").val();
                if (typeof EmailText === 'undefined') {
                    EmailText = "";
                }


                if ($scope.emailObject.Flags.IsReceiptsExists == true)
                    IsReceiptAttached = "Y";
                else
                    IsReceiptAttached = "N";


                //GET PDF INDICATOR
                $.ajax({
                    url: PdfIndicatorAPI,
                    data: {
                        envId: profileData.EnvId,
                        InvoiceId: InvoiceId,
                    },
                    dataType: "json",
                    async: false,
                    success: function (result) {
                        PdfIndicator = result;
                    }
                });
                //Get Attachement Email File
                var letterType, isReceiptAttached;
                if (!$scope.isOpenReconFromHome) {
                    letterType = 'RP';
                    isReceiptAttached = IsReceiptAttached
                    $.ajax({
                        url: GetRecapFileLocationAPI,
                        data: {
                            EnvId: profileData.EnvId,
                            InvoiceId: InvoiceId,
                            EmailPath: invoiceReportEmailUrl,
                            FromName: profileData.FirstName,
                            ContentType: PdfIndicator,
                            EmployeeId: profileData.EmployeeId,
                            addinfo: addinfoVal,
                            scalledBy: "RecapReport",
                            flag: "1"
                        },
                        dataType: "json",
                        async: false,
                        success: function (result) {
                            ReportAttachment = result;
                        }
                    });
                }
                else {
                    letterType = 'RN';
                    isReceiptAttached = 'N';
                }

                var sendemail = $.ajax({
                    url: SendmailForMatterSummaryDocumentReportAPI,type: 'POST',
                    contentType: 'application/json; charset=utf-8',
                    data: JSON.stringify({
                        ToAddress: $scope.emailObject.MailTo,
                        FromAddress: localStorageService.get("userProfileData").UserEmail,
                        CCAddress: $scope.emailObject.MailCC,
                        BCCAddress: $scope.emailObject.MailBCC,
                        Subject: $scope.emailObject.Subject,
                        EmailBody: EmailText,
                        FileAttachment: ReportAttachment,
                        Environment: localStorageService.get("userProfileData").EnvId,
                        FromUser: ReportAttachment,
                        DocumentType: "",
                        DocumentText: "",
                        DocumentName: "",
                        DocumentFileName: "",
                        DocumentDescription: "",
                        Keyword: "",
                        MatterId: "",
                        EmployeeId: "",
                        DateCreated: "",
                        AuthoredBy: "",
                        InvoiceId: InvoiceId,
                        ContentType: PdfIndicator,
                        AttchedReceipt: $('#IncludeReceipts').is(':checked') == false ? "N" : isReceiptAttached,//LSS-12508 after uncheck in recap letter receipt should not get attach in mail.
                        LetterType: letterType
                    }),
                    dataType: "json",
                    async: false,
                    success: function (result) {
                        //bootbox.alert({
                        //    message: 'Report Sent Successfully', title: "Information"
                        //});
                        $scope.emailObject.Flags.MailSend = true;
                        showLssNotification('', 'Report Sent Successfully', 'success');
                        $(".vwpanel").find(".vwpanel-close").trigger("click");
                        $('.vwpanel-header.inner-vwpanel').find('.textheaderFormat')[0].innerHTML = localStorageService.get("selectedinvoices");


                    },
                    error: function (result) {
                        $scope.emailObject.Flags.MailSend = true;
                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }
                        //LSS-6025 - Error handled at central error handler in LSSCommon.js and alert showed from there
                        //bootbox.dialog({
                        //    message: $scope.Labels.ReportEmailFailedMsg,
                        //    buttons: {
                        //        Ok: {
                        //            label: "OK",
                        //            callback: function () {
                        //            }
                        //        }
                        //    }
                        //});
                    }
                });
            }
            else
                $scope.emailObject.Flags.MailSend = true;
        }
    };

    //function DownloadReport(ReportContentHTML) {
    //    if ($scope.DisplayPrevRecapRptInTab == 'Y') {
    //        //var htmlString = JSON.stringify({ htmlString: ReportContentHTML });
    //        var key = CryptoJS.enc.Utf8.parse(reportKeys);
    //        var iv = CryptoJS.enc.Utf8.parse(reportKeys);
    //        var htmlString = JSON.stringify({
    //            htmlString: CryptoJS.AES.encrypt(CryptoJS.enc.Utf8.parse(ReportContentHTML), key,
    //                {
    //                    keySize: 128 / 8,
    //                    iv: iv,
    //                    mode: CryptoJS.mode.CBC,
    //                    padding: CryptoJS.pad.Pkcs7
    //                }).toString()
    //        });
    //        $.ajax({
    //            type: 'POST',
    //            url: getConvertHtmlToPdfAPI,
    //            data: htmlString,
    //            contentType: 'application/json; charset=utf-8',
    //            dataType: 'json',
    //            async: false,
    //            success: function (data, textStatus, xhr) {
    //                var octetStreamMime = 'application/octet-stream';
    //                var success = false;
    //                var filename = 'InvoicePreviewRecapReport.pdf' //info[0] || 'download.bin';
    //                var contentType = 'application/pdf'; // info[1] || octetStreamMime;
    //                try {
    //                    console.log(filename);
    //                    // Try using msSaveBlob if supported
    //                    console.log("Trying saveBlob method ...");
    //                    var blob = b64toBlob(data.PdfReport, "application/pdf", 512);
    //                    if (navigator.msSaveBlob)
    //                        navigator.msSaveBlob(blob, filename);
    //                    else {
    //                        // Try using other saveBlob implementations, if available
    //                        var saveBlob = navigator.webkitSaveBlob || navigator.mozSaveBlob || navigator.saveBlob;
    //                        if (saveBlob === undefined) throw "Not supported";
    //                        saveBlob(blob, filename);
    //                    }
    //                    console.log("saveBlob succeeded");
    //                    success = true;
    //                } catch (ex) {
    //                    console.log("saveBlob method failed with the following exception:");
    //                    console.log(ex);
    //                }
    //                if (!success) {
    //                    // Get the blob url creator
    //                    var urlCreator = window.URL || window.webkitURL || window.mozURL || window.msURL;
    //                    if (urlCreator) {
    //                        // Try to use a download link
    //                        var link = document.createElement('a');
    //                        if ('download' in link) {
    //                            try {
    //                                console.log("Trying download link method with simulated click ...");
    //                                var header;
    //                                if (newWindow != null) {
    //                                    header = document.createElement('header');
    //                                    header.appendChild(document.createTextNode('Loading Preview Recap Report... Invoice No: ' + InvoiceId + ''));
    //                                    newWindow.document.body.appendChild(header);
    //                                }
    //                                var iframe = document.createElement('iframe');
    //                                var file = b64toBlob(data.PdfReport, "application/pdf", 512);
    //                                var fileUrl = URL.createObjectURL(file);
    //                                iframe.src = fileUrl;
    //                                iframe.width = '100%';
    //                                iframe.height = '100%';
    //                                iframe.style.border = 'none';
    //                                if (newWindow != null) {
    //                                    newWindow.document.body.appendChild(iframe);
    //                                    newWindow.document.body.removeChild(header);
    //                                    newWindow.document.body.style.margin = 0;
    //                                }
    //                                success = true;
    //                            } catch (ex) {
    //                                console.log("Download link method with simulated click failed with the following exception:");
    //                                console.log(ex);
    //                            }
    //                        }
    //                        if (!success) {
    //                            try {
    //                                //console.log("Trying download link method with window.location ...");
    //                                //var blob = b64toBlob(data.PdfReport, "application/pdf", 512);
    //                                var iframe = document.createElement('iframe');
    //                                var file = b64toBlob(data.PdfReport, "application/pdf", 512);
    //                                var fileUrl = URL.createObjectURL(file);
    //                                iframe.src = fileUrl;
    //                                iframe.width = '100%';
    //                                iframe.height = '100%';
    //                                iframe.style.border = 'none';
    //                                if (newWindow != null) {
    //                                    newWindow.document.body.appendChild(iframe);
    //                                    newWindow.document.body.removeChild($scope.header);
    //                                    newWindow.document.body.style.margin = 0;
    //                                }
    //                                console.log("Download link method with window.location succeeded");
    //                                success = true;
    //                            } catch (ex) {
    //                                console.log("Download link method with window.location failed with the following exception:");
    //                                console.log(ex);
    //                            }
    //                        }
    //                    }
    //                }
    //                if (!success) {
    //                    console.log("No methods worked for saving the arraybuffer, using last resort window.open");
    //                    window.open(httpPath, '_blank', '');
    //                }
    //            },
    //            error: function (data, textStatus, xhr) {
    //                kendo.ui.progress($(document.body), false);
    //            }
    //        });
    //    }
    //}

    //LSS-5646 - Set report content height based on window height.
    function resizeFixed() {
        var windowHeight = $(window).height();
        //var reportHeaderHeight = $("#ReportHeader").outerHeight();
        $("#PdfParentContainer").height(windowHeight - 107 - 120);
    }

    $("body").addClass("body-noscroll");

    $(".vwpanel").find(".vwpanel-close").on("click", function () {
        $("body").removeClass("body-noscroll");
        $(window).off('resize');
    });

    //LSS-6168 - Remove body-noscroll class from body, when location change starts
    $scope.$on('$locationChangeStart', function (event, next, current) {
        $("body").removeClass("body-noscroll");
        $(window).off('resize');
    });

    resizeFixed();
    $(window).resize(resizeFixed);

}]);