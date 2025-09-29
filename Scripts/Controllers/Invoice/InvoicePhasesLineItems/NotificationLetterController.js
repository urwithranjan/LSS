lssMvcApp.controllerProvider.register("NotificationLetterCtrl", ['$scope', '$timeout', 'commonLssService', function ($scope, $timeout, commonLssService) {
    updateTokens();

    //Local storage Variable
    var profileData = localStorageService.get("userProfileData");
    $scope.showMailPanel = true;
    $scope.showMailbutton = true;
    var separator = "|";
    var msgEmailTo = "";
    //$scope.Labels = GetScreenLocalizationLabels("NotificationLetterReport");
    var InvoiceId = 0;
    var MatterId = 0;
    var sReturn;
    var ReportAttachment = '';


    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.emailObject = {
        Labels: {
            SendButton: $scope.Labels.lblHomeNotSendTtl,
            PrintButton: "Print",
            To: $scope.Labels.lblHomeNotToTitle,
            CC: $scope.Labels.lblHomeNotCcTitle,
            BCC: $scope.Labels.lblHomeNotBccTitle,
            Subject: $scope.Labels.lblHomeNotSubTitle,
            TextEntryArea: $scope.Labels.lblHomeNotTextEntryTtl,
        },
        Flags: {
            ShowPrintButton: true,
            IsReceiptsExists: false,
            MailSend: true
        },
        MailTo: "",
        MailCC: "",
        MailBCC: "",
        Subject: "",
        MailNotes: "",
    }
    MatterId = localStorageService.get("selectedmatter");
    if (typeof (localStorageService.get("invoiceResult")) == 'undefined' || localStorageService.get("invoiceResult") == null) {
        InvoiceId = localStorageService.get("selectedinvoices");
        $scope.invoiceId = InvoiceId;
    }
    else {
        $scope.invoiceId = localStorageService.get("invoiceResult");
        localStorageService.remove("invoiceResult");

    }

    var systemParentCoOptions = commonLssService.getSystemParentCompanyOptions();
    $scope.DisplayPrevRecapRptInTab = systemParentCoOptions[0].DisplayPrevRecapRptInTab;

    //if ($scope.DisplayPrevRecapRptInTab == 'Y') {
    //    newWindow = window.open("", "_blank");
    //    if (newWindow != null) {
    //        var title = document.createElement('title');
    //        title.appendChild(document.createTextNode('Notification Letter, Invoice No: ' + $scope.invoiceId + ''));
    //        newWindow.document.head.appendChild(title);
    //    }
    //}


    $scope.reportSource = new kendo.data.DataSource({
        //type: "json",
        transport: {
            read: {
                url: getNotificationLetterForInvoiceHomeAPI,
                dataType: 'json',
                data: {
                    envId: profileData.EnvId,
                    invoiceId: InvoiceId,
                    employeeId: profileData.EmployeeId,
                    fromName: profileData.FirstName + ' ' + profileData.LastName,
                    sendEmailInd: "Y"
                }

            }
        },
        autoSync: true,
        requestEnd: function (e) {
            $scope.emailObject.Flags.MailSend = true;

            $scope.ReportData = e.response;
            var rptArray = $scope.ReportData.split('|');
            if (rptArray[0] == 'OK') {
                var content = rptArray[1];
                var dispalyRpt = content.replace("'><nobr>", ";display:block;'><nobr>");
                rptArray[1] = dispalyRpt;
                AssignReportContent(rptArray);
                if (dispalyRpt != '') {
                    $("#ReportContent").html(dispalyRpt);
                }
            }
            else {
                bootbox.alert({
                    message: $scope.Labels.NoFRsMessage,
                    title: "Information"
                });
            }
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }
            $('#ReportContent')[0].innerHTML = '<style>a img{border:none !important;} table tr td{border:none !important;}</style>' + $('#ReportContent')[0].innerHTML;

            kendo.ui.progress($(document.body), false);
            if ($scope.DisplayPrevRecapRptInTab == "Y") {
                $scope.print(true);
            }

            //loadPdfReport(reportContent, '#pdfContainer');
            //commonLssService.DownloadReport($('#ReportContent')[0].innerHTML);
        }
    });
    //$('#ReportContent').hide();
    kendo.ui.progress($(document.body), true);
    $scope.reportSource.read();


    //LSS-5580 - Manu - Commented unnecessary call to the API. Same function is handled by getNotificationLetterForInvoiceHomeAPI call.
    //$scope.buildFunc = function () {
    //    $.ajax({
    //        url: BuildNotificationLetterPageAPI,
    //        data: {
    //            iEnvId: profileData.EnvId,
    //            invoiceId: InvoiceId,
    //            Url: invoiceReportEmailUrl
    //        },
    //        dataType: "json",
    //        async: false,
    //        success: function (result) {
    //            if (result != null && result != "") {
    //                var returnArray = result.split(separator);
    //                AssignReportContent(returnArray);
    //                ReportContent = result;
    //            }
    //            else
    //                $scope.showMailbutton = false;
    //        }

    //    });
    //}
    //();

    //$scope.BCCMail = "";
    function AssignReportContent(returnArray) {
        if (returnArray[0] != "OK")
            aLetterError = returnArray;
        else {
            if (returnArray.length === 6) {
                $scope.ReportContent = returnArray[1];
                $scope.emailObject.MailTo = returnArray[2];
                $scope.EmailFileName = returnArray[3];
                $scope.emailObject.MailCC = returnArray[4];
                //$scope.BCCMail = "";
                $scope.emailObject.Subject = returnArray[5];
                $scope.emailObject.MailNotes = "Please review the attached document.";

            } else {
                $scope.showMailPanel = false;
            }
        }
        $scope.emailObject.directiveFunction();
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }


    $scope.closeReport = function () {
        $(".vwpanel").find(".vwpanel-close").trigger("click");
    };

    $scope.SendEmailMatterSummaryReport = function () {
        //let bMailSend = $('#btnSendMails').prop('disabled');
        if (true) {
            //$('#btnSendMails').prop('disabled', true);
            var PdfIndicator;
            var desc = "Notification Letter - Invoice: " + InvoiceId;
            var ToAddr = $scope.emailObject.MailTo;
            var CCAddr = $scope.emailObject.MailCC;
            var BCcAddr = $scope.emailObject.MailBCC;
            var mailNotes = $scope.emailObject.MailNotes;
            var EmailText = $scope.EmailNotes;
            $scope.SubjectMail = $scope.emailObject.Subject;
            var addinfoVal = "";
            if (typeof EmailText === 'undefined') {
                EmailText = "";
            }
            if ($scope.emailObject.Flags.MailSend == true) {
                $scope.emailObject.Flags.MailSend = false;

                var body = document.getElementById("ReportContent").outerHTML;
                body = body.trim().replace(/>\s+</g, '><');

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
                ////Get Attachement Email File 
                //$.ajax({
                //    url: GetNotificationFileLocationAPI,
                //    data: {
                //        EnvId: profileData.EnvId,
                //        InvoiceId: InvoiceId,
                //        EmailPath: invoiceReportEmailUrl,
                //        FromName: profileData.FirstName + ' ' + profileData.LastName,
                //        ContentType: PdfIndicator,
                //        EmployeeId: profileData.EmployeeId,
                //        addinfo: addinfoVal
                //    },
                //    dataType: "json",
                //    async: false,
                //    success: function (result) {
                //        ReportAttachment = result;

                //    }
                //});

                ReportAttachment = $scope.EmailFileName;
                var dt = new Date();
                var creatDate = kendo.toString(new Date(), "MM/dd/yyyy")

                var sendemail = $.ajax({
                    url: SendmailForMatterSummaryDocumentReportAPI,type: 'POST',
                    contentType: 'application/json; charset=utf-8',
                    data: JSON.stringify({
                        ToAddress: ToAddr,
                        FromAddress: localStorageService.get("userProfileData").UserEmail,
                        CCAddress: CCAddr,
                        BCCAddress: BCcAddr,
                        Subject: $scope.SubjectMail,
                        EmailBody: EmailText,
                        FileAttachment: ReportAttachment,
                        Environment: localStorageService.get("userProfileData").EnvId,
                        FromUser: ReportAttachment,
                        DocumentType: '', //DocumentType should be set as blank. Otherwise document is attached in DocMan table.
                        DocumentText: "",
                        DocumentName: desc,
                        DocumentFileName: ReportAttachment,
                        DocumentDescription: desc,
                        Keyword: desc,
                        MatterId: MatterId,
                        EmployeeId: profileData.EmployeeId,
                        DateCreated: creatDate, //  dt.getMonth() + "/" + dt.getDay() + "/" + dt.getFullYear(),
                        AuthoredBy: profileData.FirstName,
                        InvoiceId: InvoiceId,
                        ContentType: PdfIndicator,
                        AttchedReceipt: "",
                        LetterType: 'NL'
                    }),
                    dataType: "json",
                    async: false,
                    success: function (result) {
                        $scope.emailObject.Flags.MailSend = true;

                        showLssNotification('', "Report Sent Successfully", 'success');
                        $(".vwpanel").find(".vwpanel-close").trigger("click");
                    },
                    error: function (result) {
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
                        $scope.emailObject.Flags.MailSend = true;
                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }
                    }
                });
            }
            
        }

    };

    $scope.print = function (NoPrintDialog) {
        var printContents = $('#ReportContent')[0].innerHTML;
        var title = "Notification Letter";
        var printWindow = window.open('InvoiceReportBody', '_blank');
        printWindow.document.open();
        printWindow.document.write('<html><head><title>' + title + '</title></head><body>');
        printWindow.document.write('<style>@media print {.no-print { display: none !important;}}</style><div><button onclick="window.print();" class="no-print">Print</button></div>' + printContents + '</body></html>');
        if (NoPrintDialog == undefined) {
            printWindow.print();
            printWindow.document.close();
        }
    }

    //LSS-5646 - Set report content height based on window height.
    function resizeContainer() {
        var windowHeight = $(window).height();
        //var reportHeaderHeight = $scope.showMailPanel ? 122 : 40;
        var reportHeaderHeight = $("#divmailinfoDir").outerHeight();
        // $("#PdfParentContainer").height(windowHeight - reportHeaderHeight - 110);
        $("#PdfParentContainer").height(windowHeight - 107 - 115);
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

    resizeContainer();
    $(window).resize(resizeContainer);


}]);




