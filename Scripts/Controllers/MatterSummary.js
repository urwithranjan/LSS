var profileData = localStorageService.get("userProfileData");
var matterSummaryInfo = "";
var ReportAttachment = "";
var ReportInvoiceId = 0;
var LetterType;
var ReconVersions = 1;
var ReconInvoiceId = "";
var ReconPhase = "";
var IspreliminaryReport;

lssMvcApp.controllerProvider.register("MatterSummaryCtrl", ['$scope', '$http', 'commonLssService', function ($scope, $http, commonLssService) {
    updateTokens();

    commonLssService.setTitle("Matter Summary");

    var gridSource;
    var IsDocumentAttached;
    var InvoiceData_final;
    $scope.matterId = localStorageService.get("MatterId");
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.isGroupingShowed = false;
    var DocInvoiceId = 0;
    var InvoicesMulti = [];
    var multipleInvoicesId = [];
    var multipleUids = [];
    //Show/Hide Div
    $scope.ReportName = "";
    $scope.ShowMatterSummaryDiv = true;
    $scope.HideInvoiceDataDiv = true;
    $scope.disableDocumentButton = true;
    $scope.disableViewInvoiceButton = true;
    $scope.ShowDocumentGridDiv = false;
    $scope.ShowLineItemDetailsDiv = false;
    $scope.ShowReportDiv = false;
    $scope.ShowReconVersionDiv = false;
    $scope.ReconWithNotes = false;
    $scope.RconVersions = 1;
    $scope.disableRecapButton = true;
    $scope.ShowRecapBulkDiv = false;
    $scope.TotalOriginalAmount = 0.00;
    $scope.TotalFinalAmount = 0.00;
    $scope.TotalReconAmount = 0.00;
    $scope.RequiredFields = GetScreenRequiredFieldsLabels("MatterSummary");
    $scope.DocumentGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Matter Summary Document Grid Export', 'ReceiptGrid'));
    $scope.DocumentGridSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: GetDocumentFileDetailsAPI,
                    type: 'POST',
                    contentType: 'application/json; charset=utf-8',
                    data: JSON.stringify({
                        iEnvId: profileData.EnvId,
                        iInvoiceIds: DocInvoiceId,
                    }),
                    dataType: "json",
                    async: false,
                    cache: false,
                    success: function (result) {
                        setTimeout(function () {
                            options.success(result);
                        }, 500);

                    }
                });
            }
        },
        pageSize: $scope.DocumentGridOptions.pageable.pageSize
    });
    $scope.DocumentGridOptions.dataSource = $scope.DocumentGridSource;
    $scope.DocumentGridOptions.autoBind = true;
    $scope.DocumentGridOptions.columns = [{ field: "DocumentType", title: $scope.Labels.SRH1_DocumentType, minScreenWidth: mobileWidth },
        { field: "InvoiceId", title: $scope.Labels.SRH1_InvoiceId, minScreenWidth: mobileWidth, attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" } },
        { field: "DocumentName", title: $scope.Labels.SRH1_DocumentName, template: "<a href=\"\\#\" onclick=\"\DownloadFile(#=Version#,#=DocmanId#); return false;\" >#= DocumentName #</a>", minScreenWidth: mobileWidth },
        { field: "Version", title: $scope.Labels.SRH1_Version, minScreenWidth: mobileWidth },
        { field: "FileName", title: $scope.Labels.SRH1_FileName, minScreenWidth: mobileWidth },
        { field: "FileSize", title: $scope.Labels.SRH1_FileSize, minScreenWidth: mobileWidth },
        { field: "UploadedBy", title: $scope.Labels.SRH1_UploadedBy, minScreenWidth: mobileWidth },
        { field: "UploadedDate", title: $scope.Labels.SRH1_UploadedDate, minScreenWidth: mobileWidth },
        { field: "AuthoredBy", title: $scope.Labels.SRH1_AuthoredBy, minScreenWidth: mobileWidth },
        { field: "AuthoredDate", title: $scope.Labels.SRH1_AuthoredDate, minScreenWidth: mobileWidth }]
    $scope.emailObject = {
        Labels: {
            SendButton: $scope.Labels.SendInvoice,
            PrintButton: $scope.Labels.PrintInvoice,
            To: "To",
            CC: "CC",
            BCC: "BCC",
            Subject: "Subject",
            TextEntryArea: "Email text entry area",
            IncludeReceipts: "Include Receipts"
        },
        Flags: {
            ShowPrintButton: true,
            ShowCloseButton: true,
            IsReceiptsExists: false,
            MailSend: true,
            DirAddrs: false
        },
        MailTo: profileData.UserEmail,
        MailCC: "",
        MailBCC: "",
        Subject: "",
        MailNotes: ""
    }

    $scope.MatterSummaryGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Matter Summary Grid Export', 'SummaryGrid'));

    $scope.MatterSummaryGridOptions.dataSource = new kendo.data.DataSource({
        transport: {
            read: function (options) {
                $.ajax({
                    url: MatterSummaryAPI,
                    data: {
                        env_id: profileData.EnvId,
                        employeeId: profileData.EmployeeId,
                        matterid: $scope.matterId
                    },
                    dataType: "json",
                    async: false,
                    success: function (result) {
                        getSummary(result); 
                        setTimeout(function () {
                            options.success(result);
                        }, 500);
                    }
                });
            }
        },
        pageSize: $scope.MatterSummaryGridOptions.pageable.pageSize,
        schema: {
            model: {
                fields: {
                    ReceivedDate: { type: "date" },
                    OriginalAmount: { type: "number" },
                    FirmName: { type: "string" },
                    Id: { type: "number" },
                    ClaimNumber: { type: "string" },
                    FirmInvoiceNumber: { type: "string" },
                    Phase: { type: "string" },
                    InvoiceDate: { type: "date" },
                    Final_Amt: { type: "number" },
                    Total_Recon_Amt: { type: "number" },
                    Submitted_By: { type: "string" }
                }
            }
        }
    });

    function getSummary(data) {
        var tempTotalOriginalAmount = 0.00
        var tempTotalFinalAmount = 0.00;
        var tempTotalReconAmount = 0.00;
        for (var i = 0; i < data.length; i++) {
             
            tempTotalOriginalAmount += Math.floor((data[i].OriginalAmount) * 100) / 100;
            tempTotalFinalAmount += Math.floor((data[i].Final_Amt) * 100) / 100;
            tempTotalReconAmount += Math.floor((data[i].Total_Recon_Amt) * 100) / 100;             
        }


        var formatter = new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2,
        });


        $scope.TotalOriginalAmount = formatter.format(tempTotalOriginalAmount)
        $scope.TotalFinalAmount = formatter.format(tempTotalFinalAmount)
        $scope.TotalReconAmount = formatter.format(tempTotalReconAmount)
    }

    $scope.MatterSummaryGridOptions.selectable = "row";
    //$scope.MatterSummaryGridOptions.persistSelection = true;
    $scope.MatterSummaryGridOptions.columns = [{ field: "ReceivedDate", title: $scope.Labels.SRH1_ReceivedDate, minScreenWidth: mobileWidth, template: "#= kendo.toString(kendo.parseDate(ReceivedDate, 'yyyy-MM-dd'), 'MM/dd/yyyy') #" },
        { field: "OriginalAmount", title: $scope.Labels.SRH1_OriginalAmount, minScreenWidth: mobileWidth, attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }, format: "{0:n2}" },
        { field: "Final_Amt", title: $scope.Labels.SRH1_FinalAmt, minScreenWidth: mobileWidth, attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }, format: "{0:n2}" },
        { field: "Total_Recon_Amt", title: $scope.Labels.SRH1_ReconAmt, minScreenWidth: mobileWidth, attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }, format: "{0:n2}" },
        { field: "FirmName", title: $scope.Labels.SRH1_FirmName, minScreenWidth: mobileWidth },
        { field: "Id", title: $scope.Labels.SRH1_SummaryInvoiceId, template: "<a href=\"\\#\" onclick=\"\ViewInvoice(#=Id#); return false;\" >#= Id #</a>", minScreenWidth: mobileWidth },
        { field: "ClaimNumber", attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }, title: $scope.Labels.SRH1_ClaimNumber, minScreenWidth: mobileWidth },
        { field: "FirmInvoiceNumber", attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }, title: $scope.Labels.SRH1_FirmInvoiceNumber, minScreenWidth: mobileWidth },
        { field: "Phase", title: $scope.Labels.SRH1_Phase, minScreenWidth: mobileWidth },
        { field: "Submitted_By", title: $scope.Labels.SRH1_SubmittedBy, minScreenWidth: mobileWidth },
        { field: "InvoiceDate", title: $scope.Labels.SRH1_InvoiceDate, minScreenWidth: mobileWidth, template: "#= kendo.toString(kendo.parseDate(InvoiceDate, 'yyyy-MM-dd'), 'MM/dd/yyyy') #" }];

    $scope.MatterSummaryGridOptions.dataBound = function (e) {
        commonLssService.CheckGrid('LSS Matter Summary Grid Export', 'SummaryGrid');
    };

    $scope.InvoiceLIGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Matter Summary Invoice Line Items Grid Export', 'InvoiceLIGrid'));

    $scope.InvoiceLIGridOptions.dataSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                var iInvoiceIds = localStorageService.get("selectedinvoices");
                if (iInvoiceIds == null) iInvoiceIds = 0;
                $.ajax({
                    url: getInvoiceLineItemsDataAPI,
                    data: {
                        iEnvId: profileData.EnvId,
                        iInvoiceId: iInvoiceIds,
                    },
                    dataType: "json",
                    cache: false,
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {
                    }

                });
            }
        },
        pageSize: $scope.InvoiceLIGridOptions.pageable.pageSize,
        schema: {
            model: {
                id: "InvoiceId",
                fields: {
                    InvoiceId: { type: "number" },
                    LiSeq: { type: "number" },
                    PhaseCd: { type: "string" },
                    LineItemTypeCD: { type: "string" },
                    Narrative: { type: "string" },
                    Timekeeper: { type: "string" },
                    TaskDate: { type: "date" },
                    SubmittedAmount: { type: "number" },
                    AuditedAmount: { type: "number" },
                    FinalAmount: { type: "number" },
                    ReconAmount: { type: "number" }
                }
            }
        }
    });

    $scope.InvoiceLIGridOptions.columns = [

        { field: "InvoiceId", title: "Invoice ID", width: "6%" },
        { field: "LiSeq", title: $scope.Labels.INSE_LiSeq, width: "4%" },
        { field: "TaskDate", title: $scope.Labels.INSE_TaskDate, template: "#= (TaskDate === null?' ':kendo.toString(kendo.parseDate(TaskDate), 'MM/dd/yyyy'))#", width: "6%" },
        { field: "LineItemTypeCD", title: $scope.Labels.INSE_LineItemTypeCD, width: "4%" },
        { field: "PhaseCd", title: $scope.Labels.INSE_Phase, width: "4%" },
        { field: "Timekeeper", title: $scope.Labels.INSE_Timekeeper, width: "6%" },
        { field: "Narrative", title: $scope.Labels.INSE_Narrative, width: "30%" },
        { field: "SubmittedAmount", title: $scope.Labels.INSE_SubmittedAmount, width: "10%", format: "{0:n2}", attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" } },
        { field: "AuditedAmount", title: $scope.Labels.INSE_AuditedAmount, width: "10%", format: "{0:n2}", attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" } },
        { field: "FinalAmount", title: $scope.Labels.INSE_FinalAmount, width: "10%", format: "{0:n2}", attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" } },
        { field: "ReconAmount", title: $scope.Labels.INSE_ReconAmount, width: "10%", format: "{0:n2}", attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" } },
    ];

    $('#SummaryGrid').on('click', '.k-master-row', function () {
        var row = this;
        var grid = $("#SummaryGrid").data("kendoGrid");
        var item = grid.dataItem(row);
        var allRows = grid.items();

        if (item != undefined) {
            if (multipleInvoicesId.indexOf(item.Id) === -1) {
                multipleInvoicesId.push(item.Id);
                multipleUids.push(item.uid);
                InvoicesMulti.push({ InvoiceID: item.Id, PhaseCd: item.Phase });
            }
            else {
                multipleInvoicesId.splice(multipleInvoicesId.indexOf(item.Id), 1);
                multipleUids.splice(multipleUids.indexOf(item.uid), 1);
                InvoicesMulti.splice(InvoicesMulti.map(e => e.Id).indexOf(item.Id), 1);
                $(row).removeClass("k-state-selected");
            }
            $scope.CheckReconButton();
        }
        if (multipleUids.length > 0) {
            for (var i = 0; i < multipleUids.length; i++) {
                $.each(allRows, function (index, value) {
                    var row2 = $("#SummaryGrid").data("kendoGrid").tbody.find("tr[data-uid='" + multipleUids[i] + "']");
                    row2.addClass("k-state-selected");
                });
            }
        }

        localStorageService.remove("selectedinvoices");
        localStorageService.add("selectedinvoices", multipleInvoicesId.toString());

        $scope.CheckLineItemsButton();
    });

    $scope.CheckReconButton = function () {
        if (InvoicesMulti.length == 0) {
            $scope.disableRecapButton = true;
            $("#btnRecon").css("opacity", "0.5");
        } else {
            $scope.disableRecapButton = false;
            $("#btnRecon").css("opacity", "1");
            $.grep(InvoicesMulti, function (x) {
                if (x.PhaseCd != 'RECAP' && x.PhaseCd != 'RCO') {
                    $scope.disableRecapButton = true;
                    $("#btnRecon").css("opacity", "0.5");
                }
            });
        }
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    };

    $scope.BtnLIClick = function () {
        $scope.ShowLineItemGrid();
    }

    $scope.CheckLineItemsButton = function () {
        if (multipleInvoicesId.length == 0) {
            $scope.disableLIBtn = true;
            $("#btnLineItems").css("opacity", "0.5");
        }
        else {
            $scope.disableLIBtn = false;
            $("#btnLineItems").css("opacity", "1");
        }
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    };

    $scope.ShowLineItemGrid = function () {
        $scope.InvoiceLIGridOptions.dataSource.read();
        $scope.ShowMatterSummaryDiv = false;
        $scope.ShowLineItemDetailsDiv = true;
    };

    $scope.CancelLineItemGrid = function () {
        localStorageService.remove("selectedinvoices");
        $scope.ShowLineItemDetailsDiv = false;
        $scope.ShowMatterSummaryDiv = true;
        InvoicesMulti = [];
        multipleInvoicesId = [];
        multipleUids = [];
        $scope.disableLIBtn = true;
        $("#btnLineItems").css("opacity", "0.5");
        $scope.MatterSummaryGridOptions.dataSource.read();
    };

    $scope.BtnRecapClick = function () {
        $scope.ShowMatterSummaryDiv = false;
        $scope.ShowReportDiv = false;
        $scope.ShowRecapBulkDiv = true;
        $("#SubjectMailRecap").val('Attached are multiple RECAP letters');
        $("#toMailRecap").val('');
        $("#cCMailRecap").val('');
        $("#BcCMailRecap").val('');
        $("#emailTextRecap").val('');
        let grid = $("#SummaryGrid").data("kendoGrid");
        let recapRows = grid.dataSource.data();
        $scope.RecapInvoices = new Array();

        $.each(recapRows, function (key, value) {
            if (value.Phase == 'RECAP' || value.Phase == 'RCO') {
                let selected = $.grep(InvoicesMulti, function (x) {
                    return value.Id == x.InvoiceID;
                });
                if (selected.length == 1) {
                    value.Selected = true;
                } else {
                    value.Selected = false;
                }
                $scope.RecapInvoices.push(value);
            }
        });

        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    };

    $scope.closeRecapSend = function () {
        $scope.ShowReportDiv = false;
        $scope.ShowRecapBulkDiv = false;
        $scope.ShowMatterSummaryDiv = true;
    };

    $scope.BtnRecapSendClick = function () {
        let RecapHeader = $("#RecapHeader")[0];
        var mailFrom = $("#RecapHeader").find("#fromMailRecap")[0];
        let mailTo = $("#RecapHeader").find("#toMailRecap")[0];
        let mailCC = $("#RecapHeader").find("#cCMailRecap")[0];
        let mailBCC = $("#RecapHeader").find("#BcCMailRecap")[0];
        let mailSubject = $("#RecapHeader").find("#SubjectMailRecap")[0];
        let emailText = $('#emailTextRecap')[0];
        mailFrom.val = localStorageService.get("userProfileData").UserEmail;

        let subject = $("#SubjectMailRecap").val();
        let ToAddr = $("#toMailRecap").val();
        let CCAddr = $("#cCMailRecap").val();
        let BCCAddr = $("#BcCMailRecap").val();
        let EmailTextt = $("#emailTextRecap").val();

        var validator = commonLssService.EmailValidation(RecapHeader, mailFrom, mailTo, mailCC, mailBCC, mailSubject);
        if (validator.validate()) {
            let invoiceIds = new Array();
            $.grep($scope.RecapInvoices, function (x) {
                if (x.Selected == true) {
                    invoiceIds.push(x.Id);
                }
            });

            let grid = $("#SummaryGrid").getKendoGrid();
            kendo.ui.progress($("#RecapHeader"), true);

            $.ajax({
                url: RecapSentBulkAPI,
                method: "POST",
                data: {
                    InvoiceId: invoiceIds,
                    InvoiceReportEmailUrl: invoiceReportEmailUrl,
                    MailInfo: {
                        From: localStorageService.get("userProfileData").UserEmail,
                        To: ToAddr,
                        Cc: CCAddr,
                        Bcc: BCCAddr,
                        Subject: subject,
                        EmailText: EmailTextt
                    }
                },
                cache: false,
                success: function (result) {
                    if (result == true) {
                        showLssNotification('', $scope.Labels.ReportEmailSuccessMsg, 'success');
                    } else {
                        showLssNotification('', $scope.Labels.ReportEmailFailedMsg, 'success');
                    }
                    grid.clearSelection();
                    InvoicesMulti = [];
                    grid.refresh();
                    kendo.ui.progress($("#RecapHeader"), false);
                    $scope.ShowReportDiv = false;
                    $scope.ShowRecapBulkDiv = false;
                    $scope.ShowMatterSummaryDiv = true;
                    if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                        $scope.$apply();
                    }
                },
                error: function (result) {
                    showLssNotification('', $scope.Labels.ReportEmailFailedMsg, 'success');
                    grid.clearSelection();
                    InvoicesMulti = [];
                    grid.refresh();
                    kendo.ui.progress($("#RecapHeader"), false);
                    if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                        $scope.$apply();
                    }
                }
            });

        }
    };

    $scope.MatterSummaryGridOptions.detailInit = function (e) {
        loadReportButtons(e);
    }
    $scope.MatterSummaryGridOptions.detailExpand = function (e) {
        loadReportButtons(e);
        var grid = $('#SummaryGrid').data('kendoGrid');
        grid.collapseRow(this.tbody.find('tr.k-master-row').not(e.masterRow));
        InvoicesMulti = [];
        grid.tbody.children('tr').removeClass("highlight");
        $scope.CheckReconButton();
    }
    //End Matter Summary Grid

    //view invoice
    $scope.ViewInvoiceData = function (data) {
        $scope.ShowInvoiceDataDiv = true;
        $scope.ShowMatterSummaryDiv = false;
        $("#regTitle").html(data);
        $('#regTitle').blur();
        $("#regTitle").focus();
        $("#currentObject").addClass("container-fluid k-widget");
    };

    //end view invoice

    // Copy the selected text from View Invoice to Clipboard (All browsers supported)
    $scope.copyIt = function () {
        var text = "";
        if (window.getSelection) {
            if (window.getSelection().toString() == '')
                showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.CopyMsg);
            else
                text = window.getSelection().toString();
        } else if (document.selection && document.selection.type !== "Control") {
            text = document.selection.createRange().text;
        }
        if (text !== '') {
            var textArea = document.createElement("textarea");
            textArea.style.position = 'fixed';
            textArea.style.top = 0;
            textArea.style.left = 0;
            textArea.style.width = '2em';
            textArea.style.height = '2em';
            textArea.style.padding = 0;
            textArea.style.border = 'none';
            textArea.style.outline = 'none';
            textArea.style.boxShadow = 'none';
            textArea.style.background = 'transparent';
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();

            try {
                document.execCommand('copy');
            } catch (err) {
                console.log('Oops, unable to copy');
            }

            document.body.removeChild(textArea);
        } else {
            alert("Select the text you wish to copy");
        }
    };

    //Close View Invoice
    $scope.closeIt = function () {
        $scope.ShowInvoiceDataDiv = false;
        $scope.ShowMatterSummaryDiv = true;
    };
    $scope.OnLoadDocumentsGrid = function () {
        $scope.DocumentGridSource.read();
        $scope.ShowDocumentGridDiv = true;
        $scope.ShowMatterSummaryDiv = false;

    };

    //Close Report
    $scope.closeReport = function () {
        $scope.ShowReportDiv = false;
        $scope.ShowMatterSummaryDiv = true;
    };
    $scope.PrintReport = function () {
        var divContents = $("#ReportContent").html();
        var printWindow = window.open('', '', 'height=1000,width=800');
        printWindow.document.write('<html><head><title>DIV Contents</title>');
        printWindow.document.write('</head><body><div style=\"\overflow:scroll;\">');
        printWindow.document.write(divContents);
        printWindow.document.write('</div></body></html>');
        printWindow.document.close();
        printWindow.print();
    };

    function loadReportButtons(e) {
        if (e.data == undefined) {
            e.data = e.sender.dataItem(e.masterRow)
        }
        var phase = e.data.Phase;
        if (e.data.Milestone == "FIN" || e.data.Milestone == "APL") {
            if (e.data.NonPanelDivInd === 'Y')
                phase = "FAR";
            else if (e.data.NonPanelDivInd !== 'Y')
                phase = "RECAP";
        }

        var maindiv = "";
        matterSummaryInfo = e.data;
        var isfirm;//Todo
        if (localStorageService.get("userProfileData").CompanyTypeCode === 'D') {
            isfirm = false;
        }
        else {
            isfirm = true;

        }

        var maindiv = $scope.GetReportLinks(phase, isfirm, e.data.Id, e.data.NotInd);
        $("<div/>" + "<div>" + maindiv + "</div>").appendTo(e.detailCell);
    };


    $scope.GetReportLinks = function (invoicePhase, isfirm, invoiceId, notInd) {
        var mainDiv = "";
        switch (invoicePhase) {
            case 'FAR':
                mainDiv += "<a href='' disabled='disabled' class='btn' style='font-size: 11px; padding: 1px 0px;'  onclick='xSys_HandleDirectActions(\"Preliminary_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnPreliminary + "<a/></br>";
                if (notInd == 'Y')
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"Notification_button\"); return false;'>" + $scope.Labels.BtnNotification + "<a/></br>";
                else
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"Notification_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnNotification + "<a/></br>";
                mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"FAR_button\"); return false;'>" + $scope.Labels.BtnFAR + "<a/></br>";
                mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"Recap_button\"); return false;'>" + $scope.Labels.BtnRecap + "<a/></br>";
                if (!isfirm)
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"RecapWnotes_button\"); return false;'>" + $scope.Labels.BtnRecapWNotes + "<a/></br>";
                else
                    mainDiv += "<a href='' class='btn'  style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"RecapWnotes_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnRecapWNotes + "<a/></br>";

                mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"Recon_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnReconsideration + "<a/></br>";
                mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"ReconWnotes_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnReconsiderationWNotes + "<a/></br>";

                break;
            case 'RECAP':
                mainDiv += "<a href='' disabled='disabled' class='btn' style='font-size: 11px; padding: 1px 0px;'  onclick='xSys_HandleDirectActions(\"Preliminary_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnPreliminary + "<a/></br>";
                if (notInd == 'Y')
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"Notification_button\"); return false;'>" + $scope.Labels.BtnNotification + "<a/></br>";
                else
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"Notification_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnNotification + "<a/></br>";
                mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"FAR_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnFAR + "<a/></br>";
                mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"Recap_button\"); return false;'>" + $scope.Labels.BtnRecap + "<a/></br>";
                if (!isfirm)
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"RecapWnotes_button\"); return false;'>" + $scope.Labels.BtnRecapWNotes + "<a/></br>";
                else
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"RecapWnotes_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnRecapWNotes + "<a/></br>";

                mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"Recon_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnReconsideration + "<a/></br>";
                mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"ReconWnotes_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnReconsiderationWNotes + "<a/></br>";
                break;
            case 'IRE':
            case 'RAP':
                mainDiv += "<a href='' disabled='disabled' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"Preliminary_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnPreliminary + "<a/></br>";
                if (notInd == 'Y')
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"Notification_button\"); return false;'>" + $scope.Labels.BtnNotification + "<a/></br>";
                else
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"Notification_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnNotification + "<a/></br>";
                mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"FAR_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnFAR + "<a/></br>";
                mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"Recap_button\"); return false;'>" + $scope.Labels.BtnRecap + "<a/></br>";
                var RepVersions = GetReconsiderationVersions(invoiceId);
                if (!isfirm) {
                    if (RepVersions.length > 0) {
                        mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"Recon_button\"); return false;'>" + $scope.Labels.BtnReconsideration + "<a/></br>";
                        mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"ReconWnotes_button\"); return false;'>" + $scope.Labels.BtnReconsiderationWNotes + "<a/></br>";
                    }
                    else {
                        mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"Recon_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnReconsideration + "<a/></br>";
                        mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"ReconWnotes_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnReconsiderationWNotes + "<a/></br>";
                    }
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"RecapWnotes_button\"); return false;'>" + $scope.Labels.BtnRecapWNotes + "<a/></br>";
                }
                else {
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"Recon_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnReconsideration + "<a/></br>";
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"ReconWnotes_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnReconsiderationWNotes + "<a/></br>";
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"RecapWnotes_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnRecapWNotes + "<a/></br>";

                }
                break;
            case 'RCO':
                mainDiv += "<a href='' disabled='disabled' class='btn' style='font-size: 11px; padding: 1px 0px;'  onclick='xSys_HandleDirectActions(\"Preliminary_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnPreliminary + "<a/></br>";
                if (notInd == 'Y')
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"Notification_button\"); return false;'>" + $scope.Labels.BtnNotification + "<a/></br>";
                else
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"Notification_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnNotification + "<a/></br>";
                var non_panel_div_Ind;
                var count_fa_docs;
                $.ajax({
                    url: CheckNonPanelDivIndAPI,
                    data: {
                        envId: profileData.EnvId,
                        InvoiceId: invoiceId,
                    },
                    dataType: "json",
                    async: false,
                    success: function (result) {
                        non_panel_div_Ind = result;
                    }
                });
                if (non_panel_div_Ind == 'Y') {
                    $.ajax({
                        url: CheckFADocForMatterAPI,
                        data: {
                            envId: profileData.EnvId,
                            InvoiceId: invoiceId,
                        },
                        dataType: "json",
                        async: false,
                        success: function (result) {
                            count_fa_docs = result;
                        }
                    });

                    if (count_fa_docs > 0)
                        mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"FAR_button\"); return false;'>" + $scope.Labels.BtnFAR + "<a/></br>";
                }
                else {
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"FAR_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnFAR + "<a/></br>";

                }
                mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"Recap_button\"); return false;'>" + $scope.Labels.BtnRecap + "<a/></br>";
                mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;'  onclick='xSys_HandleDirectActions(\"Recon_button\"); return false;'>" + $scope.Labels.BtnReconsideration + "<a/></br>";



                if (!isfirm) {

                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;'  onclick='xSys_HandleDirectActions(\"ReconWnotes_button\"); return false;'>" + $scope.Labels.BtnReconsiderationWNotes + "<a/></br>";
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"RecapWnotes_button\"); return false;'>" + $scope.Labels.BtnRecapWNotes + "<a/></br>";

                }
                else {

                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"ReconWnotes_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnReconsiderationWNotes + "<a/></br>";
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"RecapWnotes_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnRecapWNotes + "<a/></br>";


                }
                break;
            default:
                if (!isfirm)
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;'  onclick='xSys_HandleDirectActions(\"Preliminary_button\"); return false;'>" + $scope.Labels.BtnPreliminary + "<a/></br>";
                else
                    mainDiv += "<a href='' disabled='disabled' style='font-size: 11px; padding: 1px 0px;' class='btn'  onclick='xSys_HandleDirectActions(\"Preliminary_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnPreliminary + "<a/></br>";

                if (notInd == 'Y')
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"Notification_button\"); return false;'>" + $scope.Labels.BtnNotification + "<a/></br>";
                else
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"Notification_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnNotification + "<a/></br>";
                mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"FAR_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnFAR + "<a/></br>";
                mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"Recap_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnRecap + "<a/></br>";
                mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"RecapWnotes_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnRecapWNotes + "<a/></br>";
                mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"Recon_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnReconsideration + "<a/></br>";
                mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"ReconWnotes_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnReconsiderationWNotes + "<a/></br>";
                break;


        }

        return mainDiv;
    }


    $scope.onSelectExpenseReceipt = function () {
        var grid = $("#SummaryGrid").data("kendoGrid");
        var selectedRow = grid.dataItem(grid.select());
        var invoiceId = selectedRow.Id;
        var IsDocumentAttached = $scope.CheckDocumentAttached(invoiceId);
        if (IsDocumentAttached == 'Y') {
            $scope.disableDocumentButton = false;
            $("#btnDocuments").css("opacity", "1");
        }
        else {
            $scope.disableDocumentButton = true;
            $("#btnDocuments").css("opacity", "0.5");
        }
        DocInvoiceId = invoiceId;
    };
    $scope.CheckDocumentAttached = function (invoiceId) {
        var IsDocumentAttached;
        //Check Expense Receipt attached for invoice
        $.ajax({
            url: CheckDocumentAttachedAPI,
            data: {
                iEnvId: profileData.EnvId,
                iInvoiceId: invoiceId,
            },
            dataType: "json",
            async: false,
            success: function (result) {
                IsDocumentAttached = result;

            },
            fail: function (result) {

            }

        });
        //// End Check Expense Receipt attached for invoice
        return IsDocumentAttached;
    };

    $scope.CheckExpenseReceiptAttached = function (invoiceId) {
        var IsDocumentAttached;
        //Check Expense Receipt attached for invoice
        $.ajax({
            url: CheckforReceiptAttachedAPI,
            data: {
                envId: profileData.EnvId,
                InvoiceId: invoiceId,
            },
            dataType: "json",
            async: false,
            success: function (result) {
                IsDocumentAttached = result;

            },
            fail: function (result) {

            }

        });
        //// End Check Expense Receipt attached for invoice
        return IsDocumentAttached;
    };


    $scope.CancelDocumentGrid = function () {
        $scope.ShowDocumentGridDiv = false;
        $scope.ShowMatterSummaryDiv = true;
    };

    $scope.ShowReportGrid = function () {
        $scope.ShowMatterSummaryDiv = false;
        $scope.ShowReportDiv = true;
    };
    $scope.ShowReconVersion = function () {
        $scope.ShowMatterSummaryDiv = false;
        $scope.ShowReconVersionDiv = true;
    };

    $scope.OnLoadReconReportWithVersion = function () {
        var separator = "|";
        var ReportContent = buildRecapLetterPageForRco(ReconPhase, ReconInvoiceId);
        if (ReportContent != null) {
            var returnArray = ReportContent.split(separator);
            AssignReportContent(returnArray, $scope);
        }

        $scope.ShowReconVersionDiv = false;
        $scope.ShowReportDiv = true;

    };

    $scope.OnCancelReconVersion = function () {
        $scope.ShowReconVersionDiv = false;
        $scope.ShowMatterSummaryDiv = true;

    };
    $scope.SendEmailMatterSummaryReport = function () {
        var IsReceiptAttached;
        var PdfIndicator;
        var EmailText = $scope.emailObject.MailNotes;//LSS-11958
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
                InvoiceId: ReportInvoiceId,
            },
            dataType: "json",
            async: false,
            success: function (result) {
                PdfIndicator = result;
            }
        });
        ///Get Attachement Email File 

        if (reportType == "Recap_button") {
            ///Get Attachement Email File 
            $.ajax({
                url: GetRecapFileLocationAPI,
                data: {
                    EnvId: profileData.EnvId,
                    InvoiceId: ReportInvoiceId,
                    EmailPath: invoiceReportEmailUrl,
                    FromName: profileData.FirstName,
                    ContentType: PdfIndicator,
                    EmployeeId: profileData.EmployeeId,
                    scalledBy: "Subsequent"
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    ReportAttachment = result;
                }
            });
        }
        else if (reportType == "RecapWnotes_button") {
            $.ajax({
                url: GetRecapWnotesFileLocationAPI,
                data: {
                    EnvId: profileData.EnvId,
                    InvoiceId: ReportInvoiceId,
                    EmailPath: invoiceReportEmailUrl,
                    FromName: profileData.FirstName,
                    ContentType: PdfIndicator,
                    EmployeeId: profileData.EmployeeId,
                    scalledBy: "Subsequent"
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    ReportAttachment = result;
                }
            });
        }

        var ReportHeader = $("#ReportHeader")[0];
        var mailFrom = "";
        mailFrom.val = localStorageService.get("userProfileData").UserEmail;
        var sendemail = $.ajax({
            url: SendmailForMatterSummaryDocumentReportAPI, type: 'POST',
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
                InvoiceId: ReportInvoiceId,
                ContentType: PdfIndicator,
                AttchedReceipt: $('#IncludeReceipts').is(':checked') == false ? "N" : IsReceiptAttached,//LSS-12508 after uncheck in recap letter receipt should not get attach in mail.
                LetterType: LetterType
            }),
            dataType: "json",
            async: false,
            success: function (result) {
                showLssNotification('', $scope.Labels.ReportEmailSuccessMsg, 'success');
                $scope.emailObject.Flags.MailSend = true;
                $scope.ShowReportDiv = false;
                $scope.ShowMatterSummaryDiv = true;
                $scope.emailObject.MailBCC = ""; // LSS-9408
            },
            error: function (result) {
                //LSS-6025 - Error handled at central error handler in LSSCommon.js and alert showed from there
                //showLssNotification('', $scope.Labels.ReportEmailFailedMsg, 'success');
                $scope.emailObject.Flags.MailSend = true;
                if (result.responseText.indexOf('Invalid domain for email address') == 0) {
                    $scope.ShowReportDiv = false;
                 $scope.ShowMatterSummaryDiv = true;
                 $scope.emailObject.MailBCC = ""; // LSS-9408
                }
                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }
            }
        });

    };

    $scope.CancelClick = function () {
        $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft");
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

}]);

//Matter Summary-View Invoice
function ViewInvoice(invoiceId) {
    if (invoiceId != null) {
        var InvoiceData = $.ajax({
            url: GetMatterInvoiceDataAPI,
            data: {
                iEnvId: profileData.EnvId,
                iInvoiceId: invoiceId
            },
            dataType: "json",
            async: false,
        });
        var scope = angular.element(document.getElementById("MatterSummaryMainDiv")).scope();
        scope.$apply(function () {
            scope.ViewInvoiceData(InvoiceData.responseJSON);
        });
    }
    return false;
};




//Download Expense Receipt file.
function DownloadFile(Version, DocmanId) {
    //$http is anugaljs function but using in outside the scope. So by adding this line , we can use $http outside the angularjs scope.
    var $http = angular.element('html').injector().get('$http');

    $http({
        method: 'GET',
        cache: false,
        url: "" + RetriveDocumentFileAPI + "?iEnvId=" + profileData.EnvId + "&Docman_ID=" + DocmanId + "&Version_Num=" + Version,
        responseType: 'arraybuffer',
        headers: {
            'Content-Type': 'application/json; charset=utf-8'
        }
    }).success(function (data, status, headers) {
        var octetStreamMime = 'application/octet-stream';
        var success = false;
        // Get the headers
        headers = headers();
        var info = headers['content-type'].split("|");
        info[0].replace(/^^/g, ' ');
        var filename = info[0] || 'download.bin';
        var contentType = info[1] || octetStreamMime;

        try {
            console.log(filename);
            // Try using msSaveBlob if supported
            console.log("Trying saveBlob method ...");
            var blob = new Blob([data], {
                type: contentType
            });
            if (navigator.msSaveOrOpenBlob)
                navigator.msSaveOrOpenBlob(blob, filename);
            else {
                // Try using other saveBlob implementations, if available
                var saveBlob = navigator.webkitSaveBlob || navigator.mozSaveBlob || navigator.saveBlob;
                if (saveBlob === undefined) throw "Not supported";
                saveBlob(blob, filename);
            }
            console.log("saveBlob succeeded");
            success = true;
        } catch (ex) {
            console.log("saveBlob method failed with the following exception:");
            console.log(ex);
        }

        if (!success) {
            // Get the blob url creator
            var urlCreator = window.URL || window.webkitURL || window.mozURL || window.msURL;
            if (urlCreator) {
                // Try to use a download link
                var link = document.createElement('a');
                if ('download' in link) {
                    try {
                        console.log("Trying download link method with simulated click ...");
                        var blob = new Blob([data], {
                            type: contentType
                        });
                        var url = urlCreator.createObjectURL(blob);
                        link.setAttribute('href', url);
                        link.setAttribute("download", filename);
                        var event = document.createEvent('MouseEvents');
                        event.initMouseEvent('click', true, true, window, 1, 0, 0, 0, 0, false, false, false, false, 0, null);
                        link.dispatchEvent(event);
                        console.log("Download link method with simulated click succeeded");
                        success = true;
                    } catch (ex) {
                        console.log("Download link method with simulated click failed with the following exception:");
                        console.log(ex);
                    }
                }

                if (!success) {
                    try {
                        console.log("Trying download link method with window.location ...");
                        var blob = new Blob([data], {
                            type: octetStreamMime
                        });
                        var url = urlCreator.createObjectURL(blob);
                        window.location = url;
                        console.log("Download link method with window.location succeeded");
                        success = true;
                    } catch (ex) {
                        console.log("Download link method with window.location failed with the following exception:");
                        console.log(ex);
                    }
                }

            }
        }

        if (!success) {
            console.log("No methods worked for saving the arraybuffer, using last resort window.open");
            window.open(httpPath, '_blank', '');
        }
    }).error(function (data, status) {
        console.log("Request failed with status: " + status);
    });
    return false;
}

var reportType = "";
function xSys_HandleDirectActions(aButton, aDisabled) {
    if (aDisabled == 'disabled')
        return false;

    reportType = aButton;

    var scope = angular.element(document.getElementById("MatterSummaryMainDiv")).scope();
    var ReportContent;
    var prof = profileData;
    var aInvoice = matterSummaryInfo.Id;
    ReportInvoiceId = matterSummaryInfo.Id;
    var phase = matterSummaryInfo.Phase;
    var Isfirm = true;
    var separator = "|";
    //LETTER TYPE FOR Division side matter summary report
    if (aButton == "Recap_button" || aButton == "RecapWnotes_button") {
        LetterType = "RP";
    } else if (phase == "APL") {
        LetterType = "RA";
    } else if (aButton == "Notification_button") {
        LetterType = "NL";
    } else {
        LetterType = "";
    }
    //

    var scope = angular.element(document.getElementById("MatterSummaryMainDiv")).scope();
    scope.ReportName = aButton;
    if (aButton == "Recap_button" || aButton == "RecapWnotes_button") {
        scope.ShowIncludeReceipts = true;
        var IsDocumentAttached = scope.CheckExpenseReceiptAttached(aInvoice);
        if (IsDocumentAttached == 'Y') {
            scope.emailObject.IsReceiptsExists = true;
        }
        else {
            scope.emailObject.IsReceiptsExists = false;
        }
    }
    else {
        scope.emailObject.IsReceiptsExists = false;
        scope.ShowIncludeReceipts = false;
    }

    switch (aButton) {

        //-----------------
        //  Recap button
        //-----------------
        case "Recap_button":

            $.ajax({
                url: BuildInvoiceRecapLetterAPI,
                data: {
                    iEnvId: profileData.EnvId,
                    invoiceId: aInvoice,
                    firstname: profileData.FirstName,
                    lastname: profileData.LastName,
                    phoneno: "",
                    phase: "Subsequent",
                    notes: "",
                    versionno: "",
                    Url: invoiceReportEmailUrl,
                    EmployeeId: localStorageService.get("userProfileData").EmployeeId,
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    ReportContent = result;
                }
            });
            //}
            break;

        case 'Preliminary_button':
            separator = "~";
            var MatterInfo = matterSummaryInfo.Division + "~" + matterSummaryInfo.DivisionOffice + "~" + matterSummaryInfo.FirmName + "~" + (matterSummaryInfo.InvoiceDate).toDateString() + "~" + matterSummaryInfo.MatterName + "/" + matterSummaryInfo.MatterId + "~" + matterSummaryInfo.ClaimNumber + "~" + matterSummaryInfo.ClaimRepName + "~" + matterSummaryInfo.Id;
            IspreliminaryReport = true;
            $.ajax({
                url: BuildPreliminaryReport,
                data: {
                    iEnvId: profileData.EnvId,
                    invoiceId: aInvoice,
                    matterinfo: MatterInfo,
                    firstname: profileData.FirstName,
                    lastname: profileData.LastName,
                    phase: "Notes",
                    Url: invoiceReportEmailUrl
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    ReportContent = result;
                }
            });
            break;
        case "RecapWnotes_button":
            $.ajax({
                url: BuildInvoiceRecapLetterAPI,
                data: {
                    iEnvId: profileData.EnvId,
                    invoiceId: aInvoice,
                    firstname: profileData.FirstName,
                    lastname: profileData.LastName,
                    phoneno: "",
                    phase: "Subsequent",
                    notes: "Notes",
                    versionno: "",
                    Url: invoiceReportEmailUrl,
                    EmployeeId: localStorageService.get("userProfileData").EmployeeId,
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    ReportContent = result;
                }
            });
            break;

        case "Recon_button":
        case "ReconWnotes_button":
            if (aButton == "Recon_button")
                scope.ReconWithNotes = false;
            else if (aButton == "ReconWnotes_button")
                scope.ReconWithNotes = true;

            if (phase == 'IRE' || phase == 'RAP')
                ReportContent = buildRecapLetterPageForRcoWithVersion("IRE", aInvoice);
            else if (phase == 'RCO')
                ReportContent = buildRecapLetterPageForRcoWithVersion("RCO", aInvoice);
            break;
        case "Notification_button":
            $.ajax({
                url: BuildNotificationLetterPageAPI,
                data: {
                    iEnvId: profileData.EnvId,
                    invoiceId: aInvoice,
                    Url: invoiceReportEmailUrl
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    ReportContent = result;
                }
            });
            break;

    }
    if ((aButton == 'Recon_button' || aButton == 'ReconWnotes_button') && (ReconVersions.length > 1)) {

        scope.$apply(function () {
            scope.ShowReconVersion();
        });
    }
    else {
        if (ReportContent != null) {
            var returnArray = ReportContent.split(separator);
            AssignReportContent(returnArray, scope);
        }

        scope.$apply(function () {
            scope.ShowReportGrid();
        });

    }
    return false;
}

function AssignReportContent(returnArray, scope) {
    if (returnArray[0] != "OK")
        aLetterError = returnArray;
    else {
        if (returnArray.length === 5) {
            $("#ReportContent").html(returnArray[1]);
            scope.emailObject.MailTo = returnArray[2].toString();
            scope.emailObject.MailCC = returnArray[3].toString();
            scope.emailObject.Subject = returnArray[4].toString();

        } else {
            $("#ReportContent").html(returnArray[1]);
            scope.emailObject.MailTo = returnArray[2].toString();
            ReportAttachment = returnArray[3];
            if (returnArray.length > 4) {
                scope.emailObject.MailCC = returnArray[4].toString();
                scope.emailObject.Subject = returnArray[5].toString();
            }
        }
        if (scope.ReportName == "Recap_button" || scope.ReportName == "RecapWnotes_button" || scope.ReportName == 'Recon_button' || scope.ReportName == 'ReconWnotes_button') {
            scope.emailObject.MailTo = "";
            scope.emailObject.MailCC = "";
        }
    }
    if (IspreliminaryReport == true) {
        if (matterSummaryInfo.ASTERISK_CLAIM_NO_EMAIL_SUBJECT == "Y")
            scope.emailObject.Subject = "*" + matterSummaryInfo.ClaimNumber + " - " + matterSummaryInfo.MatterName + " - " + matterSummaryInfo.FirmInvoiceNumber;
        else
            scope.emailObject.Subject = matterSummaryInfo.MatterName + " - " + matterSummaryInfo.ClaimNumber + " - " + matterSummaryInfo.FirmInvoiceNumber;

        scope.emailObject.MailCC = "";
        IspreliminaryReport = false;
    }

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

function GetRecapLetterPageData(aPhase, aInvoice) {
    var version = -1;
    var scope = angular.element(document.getElementById("MatterSummaryMainDiv")).scope();
    if (ReconVersions.length > 0) {
        version = scope.RconVersions;

    }

    $.ajax({
        url: BuildInvoiceRecapLetterRcoAPI,
        data: {
            iEnvId: profileData.EnvId,
            invoiceId: aInvoice,
            firstname: profileData.FirstName,
            lastname: profileData.LastName,
            phoneno: "",
            phase: aPhase,
            notes: scope.ReconWithNotes == true ? "InternalNotes" : "",
            versionno: version,
            Url: invoiceReportEmailUrl,
            EmployeeId: profileData.EmployeeId,
            Letterheading: "RCO",
            calledBy: 'Subsequent'
        },
        dataType: "json",
        async: false,
        success: function (result) {
            ReportContent = result;
        }
    });
    return ReportContent;
}

function buildRecapLetterPageForRcoWithVersion(aPhase, aInvoice) {
    var scope = angular.element(document.getElementById("MatterSummaryMainDiv")).scope();
    ReconVersions = GetReconsiderationVersions(aInvoice);

    if (ReconVersions.length > 1) {
        scope.RconVersionList = ReconVersions;
        ReconInvoiceId = aInvoice;
        ReconPhase = aPhase;
    }
    else {
        scope.RconVersions = '1';
        return buildRecapLetterPageForRco(aPhase, aInvoice);

    }
}

function buildRecapLetterPageForRco(aPhase, aInvoice) {
    return GetRecapLetterPageData(aPhase, aInvoice);
}

function resizeFixed() {
    var windowHeight = $(window).height();
    //$("#ReportContent").height(windowHeight - 107 - 120);
}

$("body").addClass("body-noscroll");

$(".vwpanel").find(".vwpanel-close").on("click", function () {
    $("body").removeClass("body-noscroll");
    $(window).off('resize');
});

resizeFixed();
$(window).resize(resizeFixed);